# NanaAI Phase 18 ? full regression and release-quality recheck

Date: 17 December 2026

## Results

- Full local Python regression: **158/158 passed**, zero failures, 36.14 seconds using python -m pytest -q tests --tb=short.
- Targeted fee-guard regression: **1/1 passed**. The test exposed a real edge case: a business-proposal brief containing literal escaped newline separators caused an unknown fee to escape the placeholder guard. The backend now normalises escaped CR/LF separators before extracting the affected course/fee entity. The original source was backed up as backend/main.py.pre_escaped_newline_fee_guard_20261217.bak.
- Python compileall: passed.
- pip dependency consistency check: passed; no broken requirements.
- Frontend inline JavaScript check: passed (one inline block and three external modules).
- NanaCore bridge smoke: passed for health, model discovery, chat proxy and allowed-origin CORS.
- 365-item matrix audit: passed; 365 objectives and zero title mismatches.
- GitHub backend PR #15 acceptance: 34/34 passed (run 50022443935).
- GitHub frontend PR #20 browser-smoke runs 50033467996 and 50033476001 and syntax run 50033475869 passed before the newest reading-layout assertions were added.

## New browser acceptance

The frontend browser-smoke test now measures the computed reading workspace at desktop and mobile viewport sizes. It checks a wide desktop chat panel, full-width message row, top-aligned message flow, and no mobile horizontal overflow. The desktop/mobile layout assertions passed in a local Playwright run using installed Microsoft Edge. The full local browser script later timed out waiting for the send button to re-enable after the mocked plugin action; this is recorded as a local browser-smoke limitation, not a pass. GitHub PR #20 browser-smoke runs 50037309500 and 50037319872 passed, including these desktop/tablet/mobile assertions; frontend syntax run 50037320044 passed.

## Important boundaries

The Python backend change and 158-test run belong to the separate local NANA-AI workspace. That source is not tracked in the GitHub frontend repository and is not represented as GitHub CI evidence. The local workspace root-level pytest discovery also encountered duplicate test-module names in historical backup directories; the canonical tests directory run passed cleanly.

The repository acceptance register remains **1 Verified, 239 Partial and 125 Pending / not individually verified**. This is not a 365/365 completion certificate. DataMind and PharmIQ remain paused, and no hosting deployment or PR merge was performed.
