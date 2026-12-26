/* The rules, with no DOM code, so they run in the browser and in tests. */
(function (root) {
  "use strict";

  const LEVELS = { everyone: 1, sales: 2, leadership: 3 };
  const ROLES = {
    support: { label: "Support", clearance: 1 },
    sales: { label: "Sales", clearance: 2 },
    leadership: { label: "Leadership", clearance: 3 },
  };

  const SEED = [
    { id: "warranty", topic: "How long is the warranty?", answer: "Ten years on the frame and two years on fabric. The customer needs the order number, not the receipt.", level: "everyone", owner: "Head of Service", keywords: "warranty guarantee broken repair frame fabric" },
    { id: "delivery", topic: "How long does delivery take?", answer: "Stock chairs ship in five working days. Made-to-order chairs take six weeks.", level: "everyone", owner: "Head of Operations", keywords: "delivery ship shipping arrive lead time order weeks" },
    { id: "returns", topic: "Can a customer return a chair?", answer: "Yes, within 30 days, if it is unused. Made-to-order chairs cannot be returned.", level: "everyone", owner: "Head of Service", keywords: "return refund send back exchange" },
    { id: "expensive", topic: "How do we answer \"it's too expensive\"?", answer: "Compare cost per year. A Fernhollow chair is built to last ten years, so ask what they replace today and how often.", level: "sales", owner: "Head of Sales", keywords: "expensive price objection cheaper cost competitor" },
    { id: "discount", topic: "What discount can I offer?", answer: "Up to 8% on orders of 50 chairs or more. Nothing below 50.", level: "sales", owner: "Head of Sales", keywords: "discount reduce offer percent bulk deal", escalate: /\b(9|[1-9]\d)\s*(%|percent)|more than 8|bigger|match/i, escalateTo: "Head of Sales" },
    { id: "roadmap", topic: "When does the outdoor range launch?", answer: "Planned for the second half of next year. Do not share this with customers yet.", level: "leadership", owner: "Managing Director", keywords: "outdoor range launch roadmap new product when" },
    { id: "supplier", topic: "Are we changing the timber supplier?", answer: "A second supplier is on trial until March. The decision follows the strength tests.", level: "leadership", owner: "Managing Director", keywords: "timber supplier wood sourcing changing" },
  ];

  const STOP = new Set("a an and are be can do does for how i if in is it its long of on or our the to we what when which who with you your my me customer chair chairs".split(" "));

  const tokens = (text) =>
    text.toLowerCase().replace(/[^a-z0-9% ]/g, " ").split(/\s+/)
      .filter((word) => word && !STOP.has(word))
      .map((word) => (word.length > 3 ? word.replace(/(ing|ed|es|s)$/, "") : word));

  const canSee = (role, entry) => ROLES[role].clearance >= LEVELS[entry.level];

  function bestMatch(question, entries) {
    const asked = new Set(tokens(question));
    let best = null;
    let bestScore = 0;
    for (const entry of entries) {
      const known = new Set(tokens(`${entry.topic} ${entry.keywords || ""}`));
      const score = [...asked].filter((word) => known.has(word)).length;
      if (score > bestScore) { best = entry; bestScore = score; }
    }
    return best;
  }

  /* Search only what the role can see, so a refusal never hints at what is hidden. */
  function ask(question, role, entries) {
    const live = entries.filter((entry) => !entry.pending && canSee(role, entry));
    const entry = bestMatch(question, live);
    if (!entry) return { kind: "unknown" };
    if (entry.escalate && entry.escalate.test(question)) return { kind: "handoff", entry, to: entry.escalateTo };
    return { kind: "answer", entry };
  }

  const api = { LEVELS, ROLES, SEED, canSee, ask };
  if (typeof module !== "undefined") module.exports = api;
  else root.Brain = api;
})(this);
