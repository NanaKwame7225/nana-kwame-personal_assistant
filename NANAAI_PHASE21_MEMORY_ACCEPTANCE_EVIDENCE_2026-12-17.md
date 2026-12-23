# NanaAI Phase 21 ? preference and project-memory acceptance

Date: 17 December 2026

GitHub PR #20 Chromium browser-smoke run 50038157086 passed; frontend syntax run 50038157751 passed.

## Browser acceptance

- Preference persistence: a synthetic preference was stored, injected into the system prompt, then removed cleanly.
- Approved project context: a project note persisted and was injected only while the matching project was active.
- Automatic memory retrieval: a synthetic conversation memory marker was retrieved and included in the system prompt.
- Memory timestamps: the storedAt/savedAt timestamp parsed as a valid date.
- Project isolation: project-specific context was absent from the general project prompt.

Objectives 116, 117, 119, 124 and 132 move from Pending to Partial. They are not Verified because these tests use synthetic local browser state, one project and one memory marker; cross-device sync, real-user retention, conflict resolution, and multi-session semantic retrieval accuracy remain open.
