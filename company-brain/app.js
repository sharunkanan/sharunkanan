(() => {
  "use strict";
  const { LEVELS, ROLES, SEED, canSee, ask } = window.Brain;
  const LEVEL_LABELS = { everyone: "Everyone", sales: "Sales and leadership", leadership: "Leadership only" };
  const STARTERS = {
    support: ["How long is the warranty?", "What discount can I offer?"],
    sales: ["What discount can I offer?", "Can I offer 15% off?"],
    leadership: ["When does the outdoor range launch?", "Are we changing the timber supplier?"],
  };
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  const entries = SEED.map((entry) => ({ ...entry }));
  let role = "support";
  let used = null;

  function renderShelf() {
    const visible = entries.filter((entry) => canSee(role, entry) && !entry.pending).length;
    const waiting = entries.filter((entry) => entry.pending).length;
    $("shelf-note").textContent = `${ROLES[role].label} can use ${visible} of ${entries.length - waiting} approved entries.` + (waiting ? ` ${waiting} waiting for approval.` : "");
    $("entries").replaceChildren(...entries.map((entry) => {
      const open = canSee(role, entry);
      const item = el("li", `${open ? "" : "locked"}${entry.id === used ? " used" : ""}`);
      if (open) item.append(el("span", "topic", entry.topic));
      else item.append(el("span", "bar"), el("span", "sr", "Hidden entry"));
      item.append(el("span", "level", entry.pending ? "Waiting for approval" : LEVEL_LABELS[entry.level]));
      if (entry.pending && role === "leadership") {
        const button = el("button", "approve", "Approve");
        button.type = "button";
        button.addEventListener("click", () => { entry.pending = false; entry.owner = "Leadership"; renderShelf(); });
        item.append(button);
      }
      return item;
    }));
  }

  function renderAnswer(question) {
    const result = ask(question, role, entries);
    used = result.entry ? result.entry.id : null;
    const box = $("answer");
    box.className = `answer ${result.kind}`;
    const parts = [el("p", "asked", question)];
    if (result.kind === "answer") parts.push(el("p", "said", result.entry.answer), el("p", "basis", `Approved by ${result.entry.owner}`));
    if (result.kind === "handoff") parts.push(el("p", "said", `That one goes to a person. Ask the ${result.to}.`), el("p", "basis", "Your question is outside the approved limit, so it will not guess."));
    if (result.kind === "unknown") parts.push(el("p", "said", `There is no approved answer for ${ROLES[role].label}.`), el("p", "basis", "It will not make one up. Teach it below, or ask your lead."));
    box.replaceChildren(...parts);
    renderShelf();
  }

  function renderStarters() {
    $("starters").replaceChildren(...STARTERS[role].map((text) => {
      const button = el("button", "", text);
      button.type = "button";
      button.addEventListener("click", () => { $("question").value = text; renderAnswer(text); });
      return button;
    }));
  }

  for (const [id, { label }] of Object.entries(ROLES)) $("role").append(new Option(label, id));
  for (const id of Object.keys(LEVELS)) $("d-level").append(new Option(LEVEL_LABELS[id], id));

  $("role").addEventListener("change", (event) => {
    role = event.target.value;
    used = null;
    $("answer").replaceChildren();
    $("answer").className = "answer";
    renderStarters();
    renderShelf();
  });
  $("ask").addEventListener("submit", (event) => { event.preventDefault(); renderAnswer($("question").value.trim()); });
  $("draft").addEventListener("submit", (event) => {
    event.preventDefault();
    entries.unshift({ id: `new-${entries.length}`, topic: $("d-topic").value.trim(), answer: $("d-answer").value.trim(), level: $("d-level").value, pending: true });
    event.target.reset();
    $("d-msg").textContent = role === "leadership" ? "Sent. Approve it in the list." : "Sent. Switch to Leadership to approve it.";
    renderShelf();
  });

  const start = new URLSearchParams(location.search).get("role");
  if (ROLES[start]) { role = start; $("role").value = start; }
  renderStarters();
  renderShelf();
})();
