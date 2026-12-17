# NanaAI Phase 11 model and provider evidence ? 17 December 2026

**Focused acceptance:** 5/5 model/provider routing tests passed. The full local regression suite also passed **158/158 tests in 33.437 seconds**.

## Coverage

- Task-aware local model selection: coding requests prefer the coder model; general explanations prefer the general chat model.
- Local model fallback after a rate-limit response.
- Cloud provider chain fallback across Gemini, Groq and OpenAI after mocked expired-credential and rate-limit errors.
- Cloud fallback remains disabled unless the owner explicitly opts in.
- Stable explanation cache avoids a second generation call and excludes dynamic or sensitive requests.
- Chat-model inventory is separated from embedding-model inventory.

## Limitations

No live Gemini, Groq, OpenAI or Claude request was made; provider calls are mocked. There is no single central provider-registry abstraction, cost-aware routing, token-usage accounting, comparative output-quality benchmark or dataset-level model-selection accuracy benchmark. Claude is not configured in this local chain. These source files and tests remain in the separate local NANA-AI workspace; strict GitHub acceptance for objectives 213?230 remains Pending.
