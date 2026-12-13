import test from "node:test";
import assert from "node:assert/strict";
import { WORDS, generateJoinCode, normalizeJoinCode } from "../src/codes.js";
import { startCampaignUI } from "../src/campaigns-ui.js";

test("join codes are two hyphenated dictionary words chosen from random bytes", () => {
  assert.equal(WORDS.length, 256);
  assert.equal(new Set(WORDS).size, 256);
  assert.ok(WORDS.every(word => /^[a-z]{2,12}$/.test(word)));
  assert.equal(generateJoinCode(() => [0, 255]), `${WORDS[0]}-${WORDS[255]}`);
  assert.match(generateJoinCode(), /^[a-z]+-[a-z]+$/);
  const seen = new Set(Array.from({ length: 50 }, () => generateJoinCode()));
  assert.ok(seen.size > 40);
});

test("join code input is normalised", () => {
  assert.equal(normalizeJoinCode("  Amber  Falcon "), "amber-falcon");
  assert.equal(normalizeJoinCode("AMBER_falcon"), "amber-falcon");
});

function fakeDocument() {
  const make = () => ({
    textContent: "", value: "", hidden: false, children: [], listeners: {},
    addEventListener(type, handler) { this.listeners[type] = handler; },
    append(...nodes) { this.children.push(...nodes); },
    replaceChildren(...nodes) { this.children = nodes; },
    fire(type) { return this.listeners[type]({ preventDefault() {} }); }
  });
  const elements = {};
  for (const id of ["campaign-message", "campaign-list", "campaign-empty", "request-list",
    "create-form", "campaign-name", "join-form", "join-code"]) elements[id] = make();
  return { elements, getElementById: id => elements[id], createElement: () => make() };
}

const settle = () => new Promise(resolve => setImmediate(resolve));
const texts = node => [node.textContent, ...node.children.flatMap(texts)].filter(Boolean);

test("campaign UI lists campaigns, shows GM controls as text, and reports workflow results", async () => {
  const document = fakeDocument();
  const calls = [];
  const service = {
    async listMyCampaigns() {
      return [
        { id: "c1", name: "<b>Vale</b>", role: "gm", joinCode: "amber-falcon" },
        { id: "c2", name: "Other", role: "player", joinCode: null }
      ];
    },
    async listMyRequests() { return [{ campaignId: "c3", status: "rejected" }]; },
    async listPendingRequests(id) { calls.push(["pending", id]); return [{ uid: "u2", displayName: "Pat" }]; },
    async createCampaign(user, name) { calls.push(["create", name]); return { id: "c9", joinCode: "new-code" }; },
    async requestToJoin(user, code) { calls.push(["join", code]); return { status: "requested" }; },
    async reviewRequest(...args) { calls.push(["review", args[1], args[2], args[3]]); return true; }
  };
  const onUser = startCampaignUI(document, service);
  const e = document.elements;
  onUser({ uid: "u1" });
  await settle();
  assert.deepEqual(calls, [["pending", "c1"]]);
  const all = e["campaign-list"].children.flatMap(texts);
  assert.ok(all.includes("<b>Vale</b>"));
  assert.ok(all.includes("Join code: amber-falcon"));
  assert.ok(all.includes("Pat wants to join "));
  assert.equal(e["campaign-empty"].hidden, true);
  assert.match(e["request-list"].children[0].textContent, /rejected/);

  const approve = e["campaign-list"].children[0].children[3].children[0];
  await approve.fire("click");
  assert.deepEqual(calls.at(-2), ["review", "c1", "u2", true]);
  assert.equal(e["campaign-message"].textContent, "Player approved.");

  e["campaign-name"].value = "New";
  await e["create-form"].fire("submit");
  assert.equal(e["campaign-message"].textContent, "Campaign created. Join code: new-code");
  e["join-code"].value = "amber-falcon";
  await e["join-form"].fire("submit");
  assert.match(e["campaign-message"].textContent, /Request sent/);
  assert.equal(e["join-code"].value, "");

  service.createCampaign = async () => { throw new Error("Firebase: Error (permission-denied)."); };
  await e["create-form"].fire("submit");
  assert.equal(e["campaign-message"].textContent, "That did not work. Please try again.");

  onUser(null);
  assert.deepEqual(e["campaign-list"].children, []);
});
