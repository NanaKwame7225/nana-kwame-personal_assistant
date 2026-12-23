# NanaAI Phase 20 ? provider routing and resource guardrails

Date: 17 December 2026

## Passing tests

- Full local regression suite: **160/160 passed**, 33.70 seconds.
- Resource guard test: **1/1 passed**. The local Ollama request uses a 4,096-token context, 512-token default output limit, six generation threads and a 90-second request timeout.
- Local-to-cloud fallback suite: **3/3 passed**. A local provider failure triggers the cloud fallback only when the owner has explicitly enabled it; cloud fallback remains disabled without opt-in; provider chaining recovers after mocked expired credentials and rate limits.
- Central provider routing is exercised through the single ollama_chat path: inventory, task-aware local model selection, local fallback, explicit cloud fallback and active-model reporting.

## Objective updates

Objectives 201 (configure model resource limits), 209 (local-to-cloud fallback) and 213 (central model-provider manager) move from Pending to Partial.

## Boundaries

These are local Python backend tests and source evidence in the separate NANA-AI workspace, not GitHub CI. Cloud-provider calls are mocked; no external provider credentials were used. The test verifies request-level limits, not host-level GPU/RAM scheduling or adaptive resource control. The six FastAPI deprecation warnings do not fail the suite.
