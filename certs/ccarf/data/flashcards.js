/* Flashcards for CCAR-F. k = deck, f = front, b = back. Inline `code` is rendered as code. */
window.CARDS = [
{
"f": "The question says: “stops early”",
"b": "Check `stop_reason`: `tool_use` continue, `end_turn` stop",
"k": "Keyword → answer"
},
{
"f": "The question says: “calls the same tool again and again”",
"b": "Tool result not appended to history",
"k": "Keyword → answer"
},
{
"f": "The question says: “never stops”",
"b": "Iteration cap, as a safety net only",
"k": "Keyword → answer"
},
{
"f": "The question says: “guaranteed / must always / AML / compliance”",
"b": "PreToolUse hook or prerequisite gate",
"k": "Keyword → answer"
},
{
"f": "The question says: “normalise formats from different tools”",
"b": "PostToolUse hook",
"k": "Keyword → answer"
},
{
"f": "The question says: “independent subtasks, slow”",
"b": "Several Task calls in one coordinator response",
"k": "Keyword → answer"
},
{
"f": "The question says: “report misses whole topics”",
"b": "Coordinator's decomposition too narrow",
"k": "Keyword → answer"
},
{
"f": "The question says: “final report has no citations”",
"b": "Coordinator dropped structured source fields",
"k": "Keyword → answer"
},
{
"f": "The question says: “compare two approaches from one analysis”",
"b": "`fork_session`",
"k": "Keyword → answer"
},
{
"f": "The question says: “a few files changed, analysis barely used them”",
"b": "Resume + name the changed files",
"k": "Keyword → answer"
},
{
"f": "The question says: “core files changed / dependencies updated”",
"b": "Fresh session + structured summary",
"k": "Keyword → answer"
},
{
"f": "The question says: “wrong tool, few similar tools”",
"b": "Improve tool descriptions",
"k": "Keyword → answer"
},
{
"f": "The question says: “descriptions good, still wrong tool”",
"b": "System prompt wording that names a tool",
"k": "Keyword → answer"
},
{
"f": "The question says: “18 tools, unreliable”",
"b": "Split by role, 4–5 per agent",
"k": "Keyword → answer"
},
{
"f": "The question says: “must call a tool, document type unknown”",
"b": "`tool_choice: any`",
"k": "Keyword → answer"
},
{
"f": "The question says: “same structure every time”",
"b": "Forced tool `{\"type\":\"tool\",\"name\":…}`",
"k": "Keyword → answer"
},
{
"f": "The question says: “model invents missing values”",
"b": "Make the fields nullable and not required",
"k": "Keyword → answer"
},
{
"f": "The question says: “inconsistent format or judgement”",
"b": "2–4 few-shot examples with reasoning",
"k": "Keyword → answer"
},
{
"f": "The question says: “malformed JSON”",
"b": "tool_use with a JSON schema",
"k": "Keyword → answer"
},
{
"f": "The question says: “line items don't add up to total”",
"b": "Validate, retry with the specific error",
"k": "Keyword → answer"
},
{
"f": "The question says: “field isn't in the source”",
"b": "No retry: null or human review",
"k": "Keyword → answer"
},
{
"f": "The question says: “50% cheaper, overnight, weekly”",
"b": "Message Batches API",
"k": "Keyword → answer"
},
{
"f": "The question says: “pre-merge, developer waits”",
"b": "Synchronous API",
"k": "Keyword → answer"
},
{
"f": "The question says: “CI job hangs waiting for input”",
"b": "`claude -p`",
"k": "Keyword → answer"
},
{
"f": "The question says: “extra instructions, keep default behaviour”",
"b": "`--append-system-prompt`",
"k": "Keyword → answer"
},
{
"f": "The question says: “new teammate, inconsistent results”",
"b": "Move rules from `~/.claude/CLAUDE.md` to project CLAUDE.md",
"k": "Keyword → answer"
},
{
"f": "The question says: “test conventions across 50+ folders”",
"b": "`.claude/rules/` with `paths:` globs",
"k": "Keyword → answer"
},
{
"f": "The question says: “skill output clutters the chat”",
"b": "`context: fork`",
"k": "Keyword → answer"
},
{
"f": "The question says: “MCP server for the whole team”",
"b": "`.mcp.json` at project root, `${TOKEN}`",
"k": "Keyword → answer"
},
{
"f": "The question says: “monolith to microservices”",
"b": "Plan mode, then direct execution",
"k": "Keyword → answer"
},
{
"f": "The question says: “one-file bug, clear stack trace”",
"b": "Direct execution",
"k": "Keyword → answer"
},
{
"f": "The question says: “review generated code”",
"b": "Independent instance, not self-review",
"k": "Keyword → answer"
},
{
"f": "The question says: “14 files, uneven depth”",
"b": "Per-file passes + one integration pass",
"k": "Keyword → answer"
},
{
"f": "The question says: “amounts and dates lost after summarising”",
"b": "Persistent case-facts block",
"k": "Keyword → answer"
},
{
"f": "The question says: “agent says \"typical patterns\"”",
"b": "Scratchpad file (context degradation)",
"k": "Keyword → answer"
},
{
"f": "The question says: “customer asks for a human”",
"b": "Escalate immediately",
"k": "Keyword → answer"
},
{
"f": "The question says: “97% accuracy, automate high confidence”",
"b": "Validate per document type; sample high-confidence too",
"k": "Keyword → answer"
},
{
"f": "The question says: “two sources disagree”",
"b": "Keep both with source and date",
"k": "Keyword → answer"
},
{
"k": "Exam vs today",
"f": "Spawning a subagent: which tool name does the exam use?",
"b": "Task (and it must be in the coordinator's `allowedTools`). Today it's called Agent."
},
{
"k": "Exam vs today",
"f": "Edit can't find a unique match. Exam fallback?",
"b": "Read the file, then Write the whole new version."
},
{
"k": "Exam vs today",
"f": "What does `/memory` do on the exam?",
"b": "Shows which memory files are loaded. It loads nothing."
},
{
"k": "Exam vs today",
"f": "Skill `allowed-tools`: what does it do on the exam?",
"b": "Restricts the skill's tools."
},
{
"k": "Exam vs today",
"f": "Too many tools: which numbers does the exam use?",
"b": "18 tools = unreliable; 4–5 per agent = reliable."
},
{
"k": "Exam vs today",
"f": "How many few-shot examples does the exam recommend?",
"b": "2–4 targeted examples, with reasoning."
},
{
"k": "Exam vs today",
"f": "Can a batch request run your tool mid-request?",
"b": "No. Multi-step tool loops need the synchronous API."
},
{
"k": "Golden rule",
"f": "Money, security, compliance, “must always”…",
"b": "Code: a PreToolUse hook or prerequisite gate. Never a prompt."
},
{
"k": "Golden rule",
"f": "Bigger model / bigger context window / longer prompt?",
"b": "Almost always a distractor. The fix is structural."
},
{
"k": "Golden rule",
"f": "Route or escalate on self-reported confidence or sentiment?",
"b": "Never. Use explicit criteria, calibrated on labelled data."
},
{
"k": "Golden rule",
"f": "Query ran and found nothing. Error?",
"b": "No: a valid empty result. Timeouts and 401s are errors."
},
{
"k": "Golden rule",
"f": "What do subagents inherit from the coordinator?",
"b": "Nothing. Everything they need goes in their prompt."
},
{
"k": "Memory aid",
"f": "PreToolUse vs PostToolUse in two words",
"b": "Pre = Prevent. Post = Polish."
},
{
"k": "Memory aid",
"f": "Grep vs Glob",
"b": "Grep = what's inside files. Glob = what files are called."
},
{
"k": "Memory aid",
"f": "Which config paths are personal?",
"b": "Anything starting with `~`, or with `local` in the name. Repo paths = team."
},
{
"k": "Memory aid",
"f": "Sessions: resume, fork or fresh?",
"b": "Still valid = resume (name changed files). Two approaches = fork. Core stale = fresh + summary."
},
{
"k": "Memory aid",
"f": "Batch API in one line",
"b": "50% cheaper, up to 24 h, match by `custom_id`, never for blocking work."
}
];
