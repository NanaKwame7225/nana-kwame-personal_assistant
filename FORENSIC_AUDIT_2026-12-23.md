# NanaAI forensic audit — 2026-12-23

## Scope and evidence

Audited the NanaAI frontend repository, NanaCore local inference bridge, Windows installer, extension manager, automation manager, and the Node/Express API proxy.

Evidence collected:
- Frontend inline/module syntax check: PASS (1 inline block, 3 external JavaScript modules).
- NanaCore bridge regression smoke test: PASS after the CORS correction (health, model discovery, chat proxy, Cloudflare Pages origin, rejection of opaque and hostile origins).
- Backend API suite: PASS (21 tests, 0 failures).
- Git whitespace/diff validation: PASS.
- Live Cloudflare Pages site: HTTP 200, previously verified; the normal-answer chat rendering fix is present.
- Local NanaCore service on this PC: NOT RUNNING / not reachable at 127.0.0.1:3210 during this audit. Therefore local model availability from the actual PC is not certified.
- No automated browser end-to-end suite was found in the frontend repository.

## Fixed in this audit branch

### NCORE-001 — Production CORS origin mismatch
Severity: High (availability / integration)
Finding: NanaCore allowed the legacy GitHub Pages origin but not the current production Cloudflare Pages origin. A live Cloudflare-hosted frontend could therefore be unable to call the local bridge from a browser.
Fix: Added https://nanaai-workspace.pages.dev to the allowlist.
Hardening: Removed the opaque `null` origin from the allowlist. Kept localhost development origins and the legacy GitHub Pages origin.
Regression coverage: Added explicit production-origin allow, opaque-origin deny, and hostile-origin deny assertions.
Status: Fixed in this branch; tests pass. This change is not yet installed on the PC's running local service.

## Verified existing controls

- Backend suite covers owner authentication, health readiness, mocked AI requests, direct chat, streaming completion, simple agent tasks, artifact generation, workspace-agent selection, MCP SSRF rejection, security headers/CORS, request validation, concurrent requests, and cancellation.
- Backend MCP gateway has tests rejecting local/private endpoints and credential-bearing/non-standard endpoint URLs. Preserve its DNS/IP safety checks during any hosting migration.
- Extension manager keeps MCP/plugin credentials in tab memory rather than the saved registry and prompts before direct plugin/MCP calls.
- NanaCore binds to 127.0.0.1, not the LAN/public interface.
- Automation manager clearly states that reminders are checked only while the workspace is open.

## Important capability gaps — not falsely marked as implemented

1. Desktop filesystem control: no verified, authenticated NanaAI-to-native-desktop tool bridge was found in the audited frontend/local-engine files. Browser JavaScript alone cannot silently create arbitrary desktop folders/files. Implement a local companion with scoped roots, explicit user grants, path traversal protection, safe atomic writes, audit logging, and per-action consent.
2. Power controls: no verified NanaAI sleep/restart/shutdown capability was found. These are disruptive actions. They must require a clear user confirmation, show the target action and delay, provide a cancellation window, and never run from an inferred or ordinary chat instruction.
3. Local AI availability: the local bridge was unreachable during the audit. The bridge smoke test uses a mocked Ollama service and proves the code path, not that Ollama/model service is installed and running on the user's PC.
4. Background reminders: current reminders depend on the browser workspace staying open. They are not guaranteed while the browser is closed or the PC sleeps.
5. Production backend: frontend Pages is live, but the AI API still points to the existing backend service. A Cloudflare Worker migration and its real provider/auth/streaming/artifact acceptance tests are not certified.
6. Browser E2E: no Playwright/Cypress/browser automation test suite was found in the frontend repo. Syntax and mocked local-engine tests do not prove all user journeys work in the browser.

## Safe implementation plan for desktop-super-AI capabilities

Priority A — Local companion foundation:
- Authenticated loopback-only companion; origin allowlist and short-lived pairing secret.
- User-approved filesystem roots (Desktop/Documents/Downloads or a selected folder); deny system folders and path traversal.
- Create/list/read/write/rename/move/delete with preview, conflict handling, safe temporary-write-and-rename, size limits, and recycle-bin semantics where possible.
- Desktop action ledger with timestamps and clear success/failure results.

Priority B — Windows controls:
- Read-only system facts first (OS, battery/power state, free disk, running processes with privacy limits).
- Sleep, restart, and shutdown only through explicit confirmation and cancellable countdown.
- Never allow arbitrary shell execution through the public chat API or untrusted MCP content.

Priority C — Quality gates:
- Browser E2E for chat, streaming, file artifacts, auth, memory, extension management, and local-engine unavailable/reconnect states.
- Security tests for origin spoofing, path traversal, symlinks/reparse points, oversized files, malformed JSON, command injection, privilege boundaries, and interrupted writes.
- Real-device acceptance for local Ollama, desktop operations, power controls, restart recovery, and user consent.
- Keep DataMind and PharmIQ paused; do not introduce Railway.

## Current verdict

NanaAI has a passing backend regression suite and passing frontend/local-bridge smoke checks, but it is not yet a fully verified desktop-operating super AI. The CORS defect is fixed in this branch. The local bridge is currently not reachable, desktop filesystem/power controls are unverified/not implemented in the audited surface, and live backend migration/E2E coverage remain open. Do not label the 365 roadmap complete until each target has reproducible acceptance evidence.


## Follow-up capability work

Added a browser-mediated Desktop Workspace panel (`desktop-workspace.js`) for explicit user-selected folder access. It supports creating a folder and writing `.txt`, `.md`, `.csv`, and `.json` files within the selected folder only. The browser permission prompt gates access; existing files require a separate overwrite confirmation. No recursive traversal, delete, arbitrary shell, or power actions are exposed. The selected folder handle is memory-only and must be selected again after reload. This is a limited safe file-creation capability, not a native desktop agent and not yet verified in a live browser session.

Validation: `node --check desktop-workspace.js`, `node scripts/check-inline-js.cjs`, and `git diff --check` passed. Browser interaction and file-write acceptance tests remain pending.


## Knowledge library expansion

Added 22 specialist knowledge packs and a one-time seed into the local Extension Studio skills registry. Pack topics cover research, finance, wealth creation, accounting, Bible/theology, AI, software, cybersecurity, analytics, economics, law, health science, education, leadership, mathematics/science, engineering, agriculture/environment, history/geopolitics, careers, project management, MCP integration, and ethics/philosophy. Added a curated book bibliography and open/authoritative source directory in KNOWLEDGE_LIBRARY_CATALOG.md, plus a catalogue of MCP projects that still require review and deployment. The knowledge-pack structural test passes and measures 16,356 characters against the current 24,000-character prompt budget. No copyrighted books were copied; no MCP server is represented as connected. Live deployment and browser acceptance remain pending.


## MCP catalogue update

Extension Studio now seeds two remote MCP candidates: Microsoft's public Learn documentation MCP endpoint and GitHub's official remote MCP endpoint. Both are disabled by default; GitHub requires authentication. The official MCP Registry is documented as a discovery metadata catalogue, not an executable server. Structural tests verify both entries exist and remain disabled. No live MCP handshake, OAuth flow or tool invocation was performed; the extension manager's currently supported remote bearer-token flow may not satisfy every provider's OAuth requirements.
