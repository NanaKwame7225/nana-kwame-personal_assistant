# NanaAI local acceptance evidence — 17 December 2026

## Verified on the connected Windows device

| Area | Result | Evidence |
|---|---:|---|
| Local Python regression suite | 161/161 passed | python -m unittest discover -s tests -v; 32.412 seconds |
| Phase 1 reasoning benchmark | 20/20 passed | 20 objective-specific screens; targeted retests; median measured latency 17.309 seconds; see `NANAAI_PHASE1_REASONING_BENCHMARK_2026-12-17.json` |
| Phase 2 orchestration benchmark | 5/5 runs passed | 8 core agents/run; 40/40 assigned subtasks; unique IDs; max concurrency 6; p50 436ms/p95 447ms using deterministic mock provider |
| Manual agent selection browser smoke | Passed | Custom Payroll Manager agent pause/re-enable persisted; PR #20 browser-smoke runs 50022476463, 50022489536 and latest 50025382126 passed |
| Phase 3 MCP/plugins/skills focused tests | 37/37 passed | agent integrations 4/4; integration gateway 15/15; enterprise ecosystem 11/11; workspace orchestrator 1/1; cloud bridge 6/6 |
| Phase 3 browser smoke | Passed | Extension Studio plugin/MCP registration and calls; custom skill creation/versioning; relevant-only activation; automatic MCP selection; Node acceptance run 50025803776; latest browser run 50027204653 |
| GitHub Node extension-manager acceptance | Passed | scripts/extension-manager-smoke.cjs; CI run 50025803776 covers skill dependency expansion, cycle protection, conflict resolution, disabled-skill exclusion, bounded selection and three curated workflow templates |
| Phase 4 research and retrieval | 13/13 passed | source verification, citation and evidence quality, research orchestration and search fallback tests |
| Phase 5 task execution | 71/71 passed | task planning, approval gates, execution status, safe retries and artifact delivery tests |
| Phase 6 memory and continuity | 14/14 passed | semantic retrieval, provenance, invalidation, idempotent reindex, backfill progress and isolated encrypted restore |
| Phase 7 files and productivity | 9/9 passed | PDF/DOCX/XLSX/PPTX/CSV generation and extraction, upload/indexing, tenant isolation and office archive validation |
| Phase 10 local AI and offline | 9/9 passed | Ollama supervisor and cloud-bridge tests; separate live NanaCore smoke passed |
| Numeric-integrity tests | 7/7 passed | Exact Decimal arithmetic and normal/streaming deterministic fast-path tests |
| Local release acceptance harness | 21/21 passed | `tools/final_acceptance.py`; previous recorded run; see local `logs/final_acceptance.json` |
| Python dependency consistency | Passed | `pip check` reported no broken requirements |
| Frontend inline JavaScript | Passed | `node scripts/check-inline-js.cjs` |
| NanaCore bridge smoke | Passed | `node local-engine/smoke-test.cjs` |
| Frontend PR #20 browser smoke | Passed | Latest GitHub run 50053461663; covers manual agent selection, Extension Studio, MCP/plugin calls, voice capture, multi-file/image attachments and reading-first layout |
| Frontend PR #20 syntax validation | Passed | Latest GitHub run 50053461813 |
| Backend PR #15 acceptance | Passed | GitHub run 50022443935; 34/34 tests including five-run orchestration benchmark |
| Backend proxy unit tests | 34/34 passed | npm test on PR #15 worktree; orchestration benchmark: 5 runs, 8 agents/run, 40/40 assignments, max concurrency 6, p50 436ms/p95 447ms (mock provider) |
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

The 160 unit tests, 7 numeric-integrity tests, 20/20 Phase 1 screens, 34/34 backend tests, Phase 2 orchestration benchmark and 37/37 Phase 3 focused tests establish a stronger local evidence baseline. They do not automatically verify all 365 roadmap objectives individually. Phase 1 remains Partial pending multi-prompt adversarial tests and semantic human review; Phase 2 objectives 39-40 remain Partial because orchestration timing uses a mock provider and manual selection is workspace-level rather than per-task; Phase 3 remains Partial because live external endpoints, SSE, automatic reconnect and external skill import are not certified. Phase 11 provider routing has 5/5 focused tests; Phase 12 voice acceptance passed on browser CI run 50030975574 using fake audio and mocked transcription. Authenticated end-to-end user-chat acceptance remains open. The repository acceptance register therefore remains conservative: 1 Verified, 282 Partial and 82 Pending / not individually verified.

Source-sync note: the Python core changes (`backend/main.py`, `tests/test_numeric_integrity.py` and `tools/reasoning_benchmark.py`) remain in the separate local NANA-AI workspace. Commit b94ff41 publishes the benchmark evidence and 365-row crosswalk to frontend PR #20; it does not include those Python source files because no matching GitHub repository is currently connected.


## Backend PR #15 follow-up — 17 December 2026

- A Windows-local test-runner issue was found: the PR test server inherited the wildcard bind address and Windows denied the bind with `EACCES`.
- Added an explicit `HOST` configuration to the backend runtime (default remains `0.0.0.0` for hosted use); the acceptance test now binds to `127.0.0.1`.
- Documented the host setting and local-only development option.
- Re-ran the complete backend PR #15 suite after the benchmark addition: **34/34 passed**.
- Pushed commit `ab37b615c5447e760f955bae397dbee79c62483a` to the existing backend PR #15 branch. GitHub acceptance workflow run 50007693813 passed.
- Follow-up benchmark commit aef9cc1 adds five eight-agent orchestration runs: 40/40 assignments, unique subtask IDs, max concurrency six, p50 436ms/p95 447ms with deterministic mock provider. The full backend suite passed 34/34 and GitHub acceptance run 50022443935 passed.


Phase 12 voice browser acceptance passed on PR #20 run 50030975574: fake-device MediaRecorder capture, transcription insertion, en-GH TTS, microphone permission denial, barge-in and transcription-outage fallback. The tests use fake audio and mocked transcription; no live Whisper or device-quality certification is claimed.

## Release acceptance rerun - 17 December 2026, 12:38 UTC

| Full Python regression | 161/161 passed | python -m unittest discover -s tests -v; 32.412 seconds |
| Release harness | 21/21 passed | tools/final_acceptance.py; 0 failed |
| Inline JavaScript parsing | 3/3 scripts passed | Fixed false-positive parser; validates each executable inline script separately |
| Python dependency consistency | Passed | pip check: no broken requirements |
| Frontend PR #20 CI | Passed | Browser smoke 50053461663; frontend syntax 50053461813 |
| Backend PR #15 CI | Passed | Acceptance run 50022443935; 34/34 tests |

The release harness initially exposed a false positive: it parsed the HTML span between the first and last script tags as one JavaScript program. The harness now enumerates executable inline script tags and parses each separately. The rerun passed all 21 checks. Authenticated user chat/stream and real external provider delivery remain explicitly untested.

| Multi-file and image attachment smoke | Passed | PR #20 browser run 50053461663; two text files and one PNG ingested together, parsed and shown as three chips; no external send |
| Reading-first responsive layout | Passed | PR #20 browser run 50052733783; desktop chat/message widths and top alignment checked; mobile 390px viewport did not overflow |

These are partial objective proofs only: image analysis accuracy, large-file upload/soak, batch server indexing, full responsive/accessibility and all attachment types remain unverified.

| Claude provider adapter contract | 1/1 passed | Mocked Anthropic Messages API, encrypted-key lookup contract, model override, system/message mapping and input/output token telemetry; no live API key or request |

Latest local regression rerun after Claude adapter change: 161/161 passed in 32.412 seconds; release acceptance 21/21 passed; pip check reported no broken requirements.
