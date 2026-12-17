# NanaAI local acceptance evidence — 17 December 2026

## Verified on the connected Windows device

| Area | Result | Evidence |
|---|---:|---|
| Local Python regression suite | 140/140 passed | `python -m unittest discover -s tests -v`; 33.874 seconds |
| Phase 1 reasoning benchmark | 20/20 passed | 20 objective-specific screens; targeted retests; median measured latency 17.309 seconds; see `NANAAI_PHASE1_REASONING_BENCHMARK_2026-12-17.json` |
| Numeric-integrity tests | 7/7 passed | Exact Decimal arithmetic and normal/streaming deterministic fast-path tests |
| Local release acceptance harness | 21/21 passed | `tools/final_acceptance.py`; previous recorded run; see local `logs/final_acceptance.json` |
| Python dependency consistency | Passed | `pip check` reported no broken requirements |
| Frontend inline JavaScript | Passed | `node scripts/check-inline-js.cjs` |
| NanaCore bridge smoke | Passed | `node local-engine/smoke-test.cjs` |
| Frontend PR #20 browser smoke | Passed | GitHub run 50002810426 |
| Frontend PR #20 syntax validation | Passed | GitHub run 50002810403 |
| Backend PR #15 acceptance | Passed | GitHub run 49912691739; 33/33 in the recorded PR acceptance run |
| Backend proxy unit tests | 21/21 passed | `npm test` on the local proxy repository |
| Backend production dependency audit | 0 vulnerabilities | `npm audit --omit=dev` |

## Local application and device observations

- Local NanaAI service responds on `http://127.0.0.1:8765`; homepage HTTP 200 and `/api/auth/status` HTTP 200. Protected system-readiness requests without an authenticated request return HTTP 401, as expected.
- The connected browser shows the NanaAI Command Centre with an owner-session sign-out control.
- Anonymous requests to owner-protected APIs return HTTP 401, as expected.
- Desktop/workspace acceptance covered routes, DOCX/XLSX operations, safe file copy/rename/move, approval gates, output saving, UI automation inspection and agent registry.
- Ollama 0.40.21 is reachable; installed models include `qwen2.5:3b`, `qwen2.5-coder:7b` and `nomic-embed-text:latest`. `ollama ps` reports the 3B model running at 100% CPU (no GPU offload observed); the benchmark median of 17.309 seconds is a local CPU-bound observation, not a warmed p95/p99 guarantee.
- First-call local generation returned the expected READY response in 18.32 seconds (3B) and 33.98 seconds (7B coder). These are first-call observations, not warmed p95 or sustained-load certification.

## Not certified by this run

- A user-submitted authenticated chat turn and full streamed response were not automated in this run.
- Live external provider delivery, email/SMS/calendar sending and third-party plugin execution were not attempted.
- DataMind and PharmIQ remain paused by owner instruction.
- No Render or Cloudflare deployment/configuration was changed.
- Production load, warmed p95/p99 latency, recovery under external infrastructure failure and accessibility/device-matrix certification remain open.

## Interpretation

The 140 unit tests, 7 numeric-integrity tests and 20/20 Phase 1 objective screens establish a stronger local evidence baseline. They do not automatically verify all 365 roadmap objectives individually: Phase 1 remains Partial pending multi-prompt adversarial tests, semantic human review and authenticated end-to-end acceptance. The repository acceptance register therefore remains conservative. See `NANAAI_365_EVIDENCE_CROSSWALK.csv` for the row-by-row comparison between the strict GitHub acceptance register and the local implementation register.

Source-sync note: the Python core changes (`backend/main.py`, `tests/test_numeric_integrity.py` and `tools/reasoning_benchmark.py`) remain in the separate local NANA-AI workspace. Commit b94ff41 publishes the benchmark evidence and 365-row crosswalk to frontend PR #20; it does not include those Python source files because no matching GitHub repository is currently connected.


## Backend PR #15 follow-up — 17 December 2026

- A Windows-local test-runner issue was found: the PR test server inherited the wildcard bind address and Windows denied the bind with `EACCES`.
- Added an explicit `HOST` configuration to the backend runtime (default remains `0.0.0.0` for hosted use); the acceptance test now binds to `127.0.0.1`.
- Documented the host setting and local-only development option.
- Re-ran the complete backend PR #15 suite locally after the fix: **33/33 passed**.
- Pushed commit `ab37b615c5447e760f955bae397dbee79c62483a` to the existing backend PR #15 branch. GitHub acceptance workflow run 50007693813 passed.
