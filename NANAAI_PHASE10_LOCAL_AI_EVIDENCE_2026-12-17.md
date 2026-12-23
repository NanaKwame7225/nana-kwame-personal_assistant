# NanaAI Phase 10 local AI and offline evidence ? 17 December 2026

## Acceptance results

- Focused Ollama supervisor and Nana cloud-bridge tests: **9/9 passed**.
- Full local regression suite: **158/158 passed**.
- Live NanaCore smoke: **passed** for health, model discovery, chat proxy and allowed-origin CORS.
- Installed local models: qwen2.5:3b, qwen2.5-coder:7b and nomic-embed-text:latest.

## Live local measurements

| Model/test | Measured latency | Result |
|---|---:|---|
| qwen2.5:3b cold first call | 5,509 ms | Returned READY; 4,591 ms model load |
| qwen2.5:3b warm second call | 320 ms | Returned READY |
| nomic-embed-text embedding | 57 ms | 768-dimensional vector |

These are single samples with a two-token response, not p50/p95/p99 or sustained-load benchmarks.

## Limitations

qwen2.5-coder:7b was installed but not exercised in this batch. Live cloud comparison, sustained throughput, resource-pressure testing, network-disconnected conversations, local-to-cloud fallback and long-duration health alerting remain open. At-rest database encryption is not claimed; encrypted backup restore is separately tested.


## Live local model routing ? Phase 19 follow-up

The actual backend ollama_chat function selected qwen2.5-coder:7b for a coding prompt (34.962s) and qwen2.5:3b for a general prompt (11.343s). Direct Ollama generation samples completed for both chat models; nomic-embed-text returned a 768-dimensional vector in 242ms. This supports Partial acceptance for objectives 199, 200 and 212. Single CPU samples only; no p95/sustained load or cloud comparison. See NANAAI_PHASE19_LIVE_MODEL_ROUTING_EVIDENCE_2026-12-17.md.


## Resource limits and local-to-cloud fallback ? Phase 20 follow-up

Full local regression passed 160/160. A targeted test confirms the Ollama request defaults to num_ctx=4096, num_predict=512, num_thread=6 and a 90-second timeout. Three provider fallback tests confirm local failure triggers cloud fallback only after explicit opt-in and that the cloud provider chain recovers from mocked expired credentials/rate limits. This supports Partial for objectives 201, 209 and 213; external providers are mocked and host-level adaptive resource scheduling remains open. See NANAAI_PHASE20_PROVIDER_RESOURCE_EVIDENCE_2026-12-17.md.


## Offline and cloud-to-local recovery ? Phase 23

Browser acceptance verifies offline callClaude and streamClaude via NanaCore, and cloud HTTP 503 recovery through a fresh local-engine health probe for both ordinary and streaming calls. Objectives 207 and 208 move to Partial; the local engine must be installed/running and production outage soak remains open.
