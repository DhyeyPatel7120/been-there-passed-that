/* Registry of certifications shown on the home page.
   To add one: copy certs/ccarf/ to certs/<id>/, edit its data files, then add an entry here. */
window.CERTS = [
  {
    id: "ccarf",
    code: "CCAR-F",
    name: "Claude Certified Architect – Foundations",
    vendor: "Anthropic",
    status: "live",                 // "live" or "soon"
    path: "certs/ccarf/",
    questions: 99,
    flashcards: 55,
    scores: [898, 940],             // real scores from people who used these notes
    blurb: "Agents, tools, MCP, Claude Code, prompts and context management. The traps that cost points, explained by people who found them first."
  },
  {
    id: "next",
    code: "???",
    name: "Your exam next",
    vendor: "Tell us which one",
    status: "soon",
    blurb: "We add certifications after we pass them. Tell us which one you are preparing for."
  }
];
