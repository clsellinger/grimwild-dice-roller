const messageFor = {
  requested: "Request sent. A GM must approve it before the campaign appears here.",
  "already-pending": "You already have a pending request for that campaign.",
  "already-member": "You are already a member of that campaign.",
  "not-found": "No campaign found for that join code."
};

export function startCampaignUI(document, service) {
  const get = id => document.getElementById(id);
  const message = get("campaign-message");
  const list = get("campaign-list");
  const empty = get("campaign-empty");
  const requestList = get("request-list");
  let user = null;
  let version = 0;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, handler) {
    const node = element("button", label);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  async function run(action, success) {
    message.textContent = "";
    try {
      const result = await action();
      if (success) message.textContent = success(result);
    } catch (failure) {
      message.textContent = failure && failure.message && !/^Firebase: /.test(failure.message)
        ? failure.message
        : "That did not work. Please try again.";
    }
  }

  async function refresh() {
    if (!user) return;
    const current = ++version;
    const uid = user.uid;
    try {
      const [campaigns, requests] = await Promise.all([service.listMyCampaigns(uid), service.listMyRequests(uid)]);
      const pending = await Promise.all(campaigns.map(campaign =>
        campaign.role === "gm" ? service.listPendingRequests(campaign.id) : []));
      if (current !== version) return;
      list.replaceChildren(...campaigns.map((campaign, index) => {
        const item = element("li");
        item.append(element("strong", campaign.name), element("span", ` (${campaign.role === "gm" ? "GM" : "Player"})`));
        if (campaign.role === "gm") {
          item.append(element("div", `Join code: ${campaign.joinCode}`));
          for (const applicant of pending[index]) {
            const row = element("div", `${applicant.displayName} wants to join `);
            row.append(
              button("Approve", () => review(campaign.id, applicant.uid, true)),
              button("Reject", () => review(campaign.id, applicant.uid, false)));
            item.append(row);
          }
        }
        return item;
      }));
      empty.hidden = campaigns.length > 0 || requests.length > 0;
      requestList.replaceChildren(...requests.map(request => element("li",
        request.status === "rejected"
          ? "A join request was rejected. You can request again with the code."
          : "A join request is awaiting GM approval.")));
    } catch {
      if (current === version) message.textContent = "Could not load your campaigns. Reload to try again.";
    }
  }

  async function review(campaignId, applicantUid, approve) {
    await run(() => service.reviewRequest(user, campaignId, applicantUid, approve),
      () => (approve ? "Player approved." : "Request rejected."));
    await refresh();
  }

  get("create-form").addEventListener("submit", async event => {
    event.preventDefault();
    const name = get("campaign-name");
    await run(() => service.createCampaign(user, name.value), result => {
      name.value = "";
      return `Campaign created. Join code: ${result.joinCode}`;
    });
    await refresh();
  });

  get("join-form").addEventListener("submit", async event => {
    event.preventDefault();
    const code = get("join-code");
    await run(() => service.requestToJoin(user, code.value), result => {
      if (result.status === "requested") code.value = "";
      return messageFor[result.status];
    });
    await refresh();
  });

  return function onUser(next) {
    user = next;
    version++;
    message.textContent = "";
    if (user) refresh();
    else {
      list.replaceChildren();
      requestList.replaceChildren();
    }
  };
}
