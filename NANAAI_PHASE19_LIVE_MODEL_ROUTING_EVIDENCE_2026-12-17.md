# NanaAI Phase 19 ? live local model routing

Date: 17 December 2026

## Live task-aware selection

The local backend's real ollama_chat function was exercised against the running Ollama service:

- Coding prompt selected qwen2.5-coder:7b and returned a non-empty Python implementation in 34.962 seconds.
- General explanation prompt selected qwen2.5:3b and returned a non-empty answer in 11.343 seconds.

This verifies the current task-aware routing decision on two live prompts, rather than only a mocked provider.

## Direct model and embedding smoke

- qwen2.5-coder:7b: 34.388 seconds, 96 generated tokens, 9.976 seconds model load.
- qwen2.5:3b: 10.434 seconds, 43 generated tokens, 4.604 seconds model load.
- nomic-embed-text:latest: 242 ms, 768-dimensional non-zero embedding.

All calls completed successfully. The local installation currently exposes qwen2.5:3b, qwen2.5-coder:7b and nomic-embed-text:latest.

## Objective status

Objectives 199 (compatible local models), 200 (task-aware local model selection) and 212 (local performance measurements) move from Pending to Partial. They are not Verified: this is a small CPU-only sample, not a sustained benchmark, quality evaluation or local-versus-cloud comparison.

The local Python backend code and live model calls are in the separate NANA-AI workspace and are not GitHub CI evidence. No cloud API was invoked.
