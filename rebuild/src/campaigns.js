import { generateJoinCode, normalizeJoinCode } from "./codes.js";

const MAX_NAME = 80;
const MAX_CODE_ATTEMPTS = 10;

export function createCampaignService(db, sdk, randomCode = generateJoinCode) {
  const { doc, collection, collectionGroup, query, where, getDoc, getDocs, setDoc,
    runTransaction, serverTimestamp } = sdk;
  const campaignOf = snapshot => snapshot.ref.parent.parent.id;

  return {
    async createCampaign(user, rawName) {
      const name = String(rawName).trim();
      if (!name || name.length > MAX_NAME) throw new Error(`Enter a campaign name of 1 to ${MAX_NAME} characters.`);
      const campaignRef = doc(collection(db, "campaigns"));
      for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
        const joinCode = randomCode();
        const created = await runTransaction(db, async tx => {
          const codeRef = doc(db, "campaignCodes", joinCode);
          if ((await tx.get(codeRef)).exists()) return false;
          tx.set(campaignRef, {
            name, gmUid: user.uid, allowExistingCharacters: false, joinCode,
            currentSessionId: null, status: "active",
            createdAt: serverTimestamp(), updatedAt: serverTimestamp()
          });
          tx.set(doc(db, "campaigns", campaignRef.id, "members", user.uid), {
            uid: user.uid, role: "gm", status: "approved",
            joinedAt: serverTimestamp(), selectedCharacterId: null
          });
          tx.set(codeRef, { campaignId: campaignRef.id, createdAt: serverTimestamp() });
          return true;
        });
        if (created) return { id: campaignRef.id, joinCode };
      }
      throw new Error("Could not reserve a unique join code. Please try again.");
    },

    async requestToJoin(user, rawCode) {
      const code = normalizeJoinCode(rawCode);
      const codeSnap = await getDoc(doc(db, "campaignCodes", code));
      if (!codeSnap.exists()) return { status: "not-found" };
      const campaignId = codeSnap.data().campaignId;
      if ((await getDoc(doc(db, "campaigns", campaignId, "members", user.uid))).exists()) {
        return { status: "already-member" };
      }
      const requestRef = doc(db, "campaigns", campaignId, "joinRequests", user.uid);
      const existing = await getDoc(requestRef);
      if (existing.exists() && existing.data().status === "pending") return { status: "already-pending" };
      await setDoc(requestRef, {
        uid: user.uid, displayName: user.displayName || user.email || "Player",
        status: "pending", requestedAt: serverTimestamp(), reviewedAt: null, reviewedBy: null
      });
      return { status: "requested" };
    },

    async listMyCampaigns(uid) {
      const memberships = await getDocs(query(collectionGroup(db, "members"), where("uid", "==", uid)));
      const campaigns = await Promise.all(memberships.docs
        .filter(member => member.data().status === "approved")
        .map(async member => {
          const campaign = await getDoc(doc(db, "campaigns", campaignOf(member)));
          if (!campaign.exists()) return null;
          const data = campaign.data();
          return { id: campaign.id, name: data.name, role: member.data().role,
            joinCode: member.data().role === "gm" ? data.joinCode : null };
        }));
      return campaigns.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
    },

    async listMyRequests(uid) {
      const requests = await getDocs(query(collectionGroup(db, "joinRequests"), where("uid", "==", uid)));
      return requests.docs
        .filter(request => request.data().status !== "approved")
        .map(request => ({ campaignId: campaignOf(request), status: request.data().status }));
    },

    async listPendingRequests(campaignId) {
      const pending = await getDocs(query(
        collection(db, "campaigns", campaignId, "joinRequests"), where("status", "==", "pending")));
      return pending.docs.map(request => ({
        uid: request.id, displayName: request.data().displayName || request.id
      }));
    },

    async reviewRequest(gmUser, campaignId, applicantUid, approve) {
      const requestRef = doc(db, "campaigns", campaignId, "joinRequests", applicantUid);
      return runTransaction(db, async tx => {
        const request = await tx.get(requestRef);
        if (!request.exists() || request.data().status !== "pending") return false;
        tx.update(requestRef, {
          status: approve ? "approved" : "rejected",
          reviewedAt: serverTimestamp(), reviewedBy: gmUser.uid
        });
        if (approve) {
          tx.set(doc(db, "campaigns", campaignId, "members", applicantUid), {
            uid: applicantUid, role: "player", status: "approved",
            joinedAt: serverTimestamp(), selectedCharacterId: null
          });
        }
        return true;
      });
    }
  };
}
