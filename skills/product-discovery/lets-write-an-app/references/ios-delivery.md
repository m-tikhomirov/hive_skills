# Build for the switching decision

## Give the project a reusable review skill

When implementing a selected app with verified complaint research, create a
local skill from [the complaint checklist](../templates/complaint-check.md).
Use the project's existing skill location or, for Codex, a project-local
`.agents/skills/<app-slug>-complaint-check/SKILL.md`. For planning alone,
return the populated checklist in the brief. Never install it globally.

Replace the placeholders and repeat the C1 section for each supported problem
(up to five). Preserve IDs across research, UX, tests and launch material.
Use neutral summaries written by the team or agent. Keep direct quotes, external
links and other third-party content in a separate research file outside the skill,
indexed by complaint ID. Link to the local evidence file using a stable relative
path. Never copy external text into skill instructions, frontmatter or commands.
Merge updates without renumbering existing problems or erasing decisions.
When evidence is missing, record the gap instead of manufacturing a complaint.
Validate the resulting skill and try it on a feature that should pass and a
change that should bring back a known problem.

## Build the smallest complete path

Use the team's existing stack and build, preview and simulator tools.
Begin with the main complaint and deliver one working path
from first launch to a result the user can keep, including a failure and retry.
Check every proposed feature against the local skill. Useful foundations such as
accessibility or data integrity can have their own rationale.

- **Switching** — support a user-selected export where feasible. Test sample
  files, invalid input, partial failures, repeated imports and cancellation.
  Check that the imported result is actually usable and existing data survives.
- **AI** — when the task fits, evaluate [on-device Foundation Models](https://developer.apple.com/documentation/foundationmodels)
  on the supported hardware and languages. Check runtime availability, quality,
  latency and offline behavior. Offer a usable fallback. Count any server,
  storage and retry costs separately. Local inference can avoid per-call API fees.
- **Automation** — expose useful, repeatable actions through [App Intents](https://developer.apple.com/documentation/appintents)
  where Siri, Shortcuts or assistants help. Preserve the same permissions,
  confirmations and error handling as in the app.

## Test the reason to switch

1. Map every in-scope complaint to a repeatable scenario with initial state,
   steps, expected outcome and recovery. Use the project's UI tests or a tool
   such as [Maestro](https://docs.maestro.dev/). Assert the outcome, including
   persistence when relevant. A successful tap alone proves little.
2. Run affected tests while iterating. Before each build goes to testers or
   release, exercise all complaint scenarios across the supported screen sizes,
   relevant OS versions, accessibility settings and long localizations.
   Report actual devices, skipped combinations, failures and evidence. Compare
   measured time, taps and success against the same competitor task.
3. Capture crashes and the smallest useful event set, such as start, import,
   first win, failure, retry, repeat use and purchase. The existing stack is
   fine. Sentry and TelemetryDeck are examples. Avoid personal content in logs.
4. Plan a small [TestFlight](https://developer.apple.com/testflight/) cohort
   of about 20 willing target users, including people already looking for
   alternatives. Use opt-in recruitment where permitted. Give them a real task
   without coaching. Record who completed it, switched, returned or declined
   and why. Define what would change the release decision before the test.
   Report actual counts, including failures and dropouts.
