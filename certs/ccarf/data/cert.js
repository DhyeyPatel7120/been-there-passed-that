/* Configuration for one certification. Copy this folder to add a new cert, then edit these values. */
window.CERT = {
  id: "ccarf",                       // used for saved-progress keys; keep it unique and stable
  code: "CCAR-F",
  name: "Claude Certified Architect – Foundations",
  vendor: "Anthropic",
  guideVersion: "exam guide v1.0",
  exam: { questions: 60, minutes: 120, passMark: 720, scaleMax: 1000 },
  domains: {
    1: { name: "Agentic Architecture & Orchestration", weight: 27 },
    2: { name: "Tool Design & MCP Integration", weight: 18 },
    3: { name: "Claude Code Configuration & Workflows", weight: 20 },
    4: { name: "Prompt Engineering & Structured Output", weight: 20 },
    5: { name: "Context Management & Reliability", weight: 15 }
  },
  mockMix: { 1: 16, 2: 11, 3: 12, 4: 12, 5: 9 }, // questions per domain in the mock exam
  domainPassPct: 80                                 // the 8/10 rule
};
