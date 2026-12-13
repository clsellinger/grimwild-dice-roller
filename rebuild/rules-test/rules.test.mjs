import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import * as sdk from "firebase/firestore";
import { createCampaignService } from "../src/campaigns.js";

const { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, collectionGroup, serverTimestamp } = sdk;
let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-grimwild-rules",
    firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") }
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const user = uid => ({ uid, displayName: `Name ${uid}`, email: `${uid}@example.com` });
const dbFor = uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const serviceFor = (uid, code) => createCampaignService(dbFor(uid), sdk, code);

async function campaignWithGm() {
  const gm = serviceFor("gm");
  const { id, joinCode } = await gm.createCampaign(user("gm"), "Ashen Vale");
  return { gm, id, joinCode };
}

const memberDoc = (uid, cid, who) => doc(dbFor(who), "campaigns", cid, "members", uid);
const requestDoc = (uid, cid, who) => doc(dbFor(who), "campaigns", cid, "joinRequests", uid);
const pendingRequest = uid => ({
  uid, displayName: "P", status: "pending", requestedAt: serverTimestamp(), reviewedAt: null, reviewedBy: null
});

test("full journey: create, discover by code, request, approve, appear in My Campaigns", async () => {
  const { gm, id, joinCode } = await campaignWithGm();
  assert.match(joinCode, /^[a-z]+-[a-z]+$/);
  assert.deepEqual(await gm.listMyCampaigns("gm"), [{ id, name: "Ashen Vale", role: "gm", joinCode }]);

  const player = serviceFor("p1");
  assert.deepEqual(await player.requestToJoin(user("p1"), "  " + joinCode.toUpperCase().replace("-", " ") + " "), { status: "requested" });
  assert.deepEqual(await player.requestToJoin(user("p1"), joinCode), { status: "already-pending" });
  assert.deepEqual(await player.requestToJoin(user("p1"), "no-suchcode"), { status: "not-found" });
  assert.deepEqual(await player.listMyCampaigns("p1"), []);
  assert.deepEqual(await player.listMyRequests("p1"), [{ campaignId: id, status: "pending" }]);
  await assertFails(getDoc(doc(dbFor("p1"), "campaigns", id)));

  assert.deepEqual(await gm.listPendingRequests(id), [{ uid: "p1", displayName: "Name p1" }]);
  assert.equal(await gm.reviewRequest(user("gm"), id, "p1", true), true);
  assert.equal(await gm.reviewRequest(user("gm"), id, "p1", true), false);
  assert.deepEqual(await gm.listPendingRequests(id), []);

  assert.deepEqual(await player.listMyCampaigns("p1"), [{ id, name: "Ashen Vale", role: "player", joinCode: null }]);
  assert.deepEqual(await player.listMyRequests("p1"), []);
  assert.deepEqual(await player.requestToJoin(user("p1"), joinCode), { status: "already-member" });
  await assertSucceeds(getDoc(doc(dbFor("p1"), "campaigns", id)));
  await assertFails(getDocs(collection(dbFor("p1"), "campaigns", id, "members")));
});

test("rejection keeps the applicant out and allows a new request", async () => {
  const { gm, id, joinCode } = await campaignWithGm();
  const player = serviceFor("p1");
  await player.requestToJoin(user("p1"), joinCode);
  await gm.reviewRequest(user("gm"), id, "p1", false);
  assert.deepEqual(await player.listMyCampaigns("p1"), []);
  assert.deepEqual(await player.listMyRequests("p1"), [{ campaignId: id, status: "rejected" }]);
  await assertFails(getDoc(doc(dbFor("p1"), "campaigns", id)));
  assert.deepEqual(await player.requestToJoin(user("p1"), joinCode), { status: "requested" });
  assert.equal((await gm.listPendingRequests(id)).length, 1);
});

test("join code collisions are retried and codes are unique", async () => {
  const { joinCode } = await campaignWithGm();
  const codes = [joinCode, joinCode, "fresh-code"];
  const second = await serviceFor("gm2", () => codes.shift()).createCampaign(user("gm2"), "Second");
  assert.equal(second.joinCode, "fresh-code");
  await assert.rejects(serviceFor("gm3", () => joinCode).createCampaign(user("gm3"), "Third"), /unique join code/);
});

test("campaign creation cannot be forged", async () => {
  const db = dbFor("evil");
  const base = () => ({
    name: "X", gmUid: "evil", allowExistingCharacters: false, joinCode: "evil-code",
    currentSessionId: null, status: "active", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  });
  const member = () => ({ uid: "evil", role: "gm", status: "approved", joinedAt: serverTimestamp(), selectedCharacterId: null });
  const code = () => ({ campaignId: "c1", createdAt: serverTimestamp() });
  const attempt = async (campaign, mem = member(), codeDoc = code()) => {
    const batch = sdk.writeBatch(db);
    batch.set(doc(db, "campaigns", "c1"), campaign);
    batch.set(doc(db, "campaigns", "c1", "members", "evil"), mem);
    batch.set(doc(db, "campaignCodes", campaign.joinCode), codeDoc);
    return batch.commit();
  };
  await assertFails(attempt({ ...base(), gmUid: "someone-else" }));
  await assertFails(attempt({ ...base(), extra: true }));
  await assertFails(attempt({ ...base(), name: "" }));
  await assertFails(attempt({ ...base(), status: "archived" }));
  await assertFails(attempt({ ...base(), joinCode: "BAD CODE" }));
  await assertFails(attempt(base(), { ...member(), role: "player" }));
  await assertFails(attempt(base(), member(), { ...code(), campaignId: "other" }));
  await assertFails(setDoc(doc(db, "campaigns", "c1"), base()));
  await assertFails(setDoc(doc(dbFor(null), "campaigns", "c1"), base()));
  await assertSucceeds(attempt(base()));
  // The creator cannot later add a second GM-membership for someone else.
  await assertFails(setDoc(doc(db, "campaigns", "c1", "members", "friend"),
    { ...member(), uid: "friend" }));
});

test("membership cannot be self-granted and only the campaign GM can review", async () => {
  const { id, joinCode } = await campaignWithGm();
  await serviceFor("gm2").createCampaign(user("gm2"), "Other");
  await serviceFor("p1").requestToJoin(user("p1"), joinCode);

  const player = () => ({ uid: "p1", role: "player", status: "approved", joinedAt: serverTimestamp(), selectedCharacterId: null });
  await assertFails(setDoc(memberDoc("p1", id, "p1"), player()));
  await assertFails(setDoc(memberDoc("p1", id, "p1"), { ...player(), role: "gm" }));
  await assertFails(updateDoc(requestDoc("p1", id, "p1"), { status: "approved" }));
  await assertFails(deleteDoc(memberDoc("gm", id, "gm")));
  await assertFails(updateDoc(memberDoc("gm", id, "gm"), { role: "player" }));

  // A GM of a different campaign has no authority here.
  await assertFails(updateDoc(requestDoc("p1", id, "gm2"), { status: "approved", reviewedAt: serverTimestamp(), reviewedBy: "gm2" }));
  await assertFails(getDoc(requestDoc("p1", id, "gm2")));
  await assertFails(getDocs(collection(dbFor("gm2"), "campaigns", id, "joinRequests")));
  await assertFails(setDoc(memberDoc("p1", id, "gm2"), player()));

  // Approving without membership, or with the wrong role, fails.
  const review = () => ({ status: "approved", reviewedAt: serverTimestamp(), reviewedBy: "gm" });
  await assertFails(updateDoc(requestDoc("p1", id, "gm"), review()));
  const gmDb = dbFor("gm");
  const batch = sdk.writeBatch(gmDb);
  batch.update(doc(gmDb, "campaigns", id, "joinRequests", "p1"), review());
  batch.set(doc(gmDb, "campaigns", id, "members", "p1"), { ...player(), role: "gm" });
  await assertFails(batch.commit());
  await assertFails(updateDoc(requestDoc("p1", id, "gm"), { ...review(), displayName: "changed" }));
});

test("join requests are validated and private to the applicant and GM", async () => {
  const { id } = await campaignWithGm();
  await assertFails(setDoc(requestDoc("p1", id, "p2"), pendingRequest("p1")));
  await assertFails(setDoc(requestDoc("p1", id, "p1"), { ...pendingRequest("p1"), status: "approved" }));
  await assertFails(setDoc(requestDoc("p1", id, "p1"), { ...pendingRequest("p1"), isAdmin: true }));
  await assertFails(setDoc(requestDoc("p1", id, null), pendingRequest("p1")));
  await assertFails(setDoc(requestDoc("p1", "missing", "p1"), pendingRequest("p1")));
  await assertSucceeds(setDoc(requestDoc("p1", id, "p1"), pendingRequest("p1")));
  await assertSucceeds(getDoc(requestDoc("p1", id, "p1")));
  await assertFails(getDoc(requestDoc("p1", id, "p2")));
  await assertFails(updateDoc(requestDoc("p1", id, "p1"), { displayName: "again" }));
  await assertFails(setDoc(requestDoc("gm", id, "gm"), pendingRequest("gm")));
});

test("join codes can be looked up but not listed, altered or revoked", async () => {
  const { id, joinCode } = await campaignWithGm();
  const stranger = dbFor("p1");
  const snap = await getDoc(doc(stranger, "campaignCodes", joinCode));
  assert.deepEqual(Object.keys(snap.data()).sort(), ["campaignId", "createdAt"]);
  assert.equal(snap.data().campaignId, id);
  await assertFails(getDoc(doc(dbFor(null), "campaignCodes", joinCode)));
  await assertFails(getDocs(collection(stranger, "campaignCodes")));
  await assertFails(updateDoc(doc(stranger, "campaignCodes", joinCode), { campaignId: "x" }));
  await assertFails(deleteDoc(doc(dbFor("gm"), "campaignCodes", joinCode)));
  await assertFails(setDoc(doc(stranger, "campaignCodes", "evil-claim"), { campaignId: id, createdAt: serverTimestamp() }));
});

test("collection-group queries only expose the caller's own records", async () => {
  const { id, joinCode } = await campaignWithGm();
  await serviceFor("p1").requestToJoin(user("p1"), joinCode);
  await assertFails(getDocs(collectionGroup(dbFor("p1"), "members")));
  await assertFails(getDocs(collectionGroup(dbFor("p1"), "joinRequests")));
  await assertFails(getDocs(sdk.query(collectionGroup(dbFor("p1"), "members"), sdk.where("uid", "==", "gm"))));
  await assertFails(getDocs(sdk.query(collectionGroup(dbFor(null), "members"), sdk.where("uid", "==", "gm"))));
  await assertFails(getDoc(doc(dbFor("p1"), "campaigns", id, "members", "gm")));
});

test("unrelated collections stay denied", async () => {
  for (const path of [["users", "p1"], ["characters", "c1"]]) {
    await assertFails(getDoc(doc(dbFor("p1"), ...path)));
    await assertFails(setDoc(doc(dbFor("p1"), ...path), { ownerUid: "p1" }));
  }
});
