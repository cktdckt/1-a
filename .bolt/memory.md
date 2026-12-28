# Project memory

## Product intent & audience

- Intended app: Vedic astrology (印度占星) birth info form — collect user birth data and show a “提交结果” (submission result) card.
- User communicates in Chinese; expects step-by-step confirmation and waits for explicit instructions before building.
- `index.html` title "Vedic Astrology Birth Info Form" suggests the form app was planned or previously existed.

## Brand personality & voice

- No visual/brand context established yet (empty scaffold).

## Visual design & UX direction

- Stack: Vite + React + TypeScript; Tailwind CSS configured (tailwind.config.js + postcss.config.js present) — styling should use Tailwind.
- `@supabase/supabase-js` is installed in dependencies but unused (no config, no code, no DB setup).
- No `src` directory exists — project is an empty scaffold; preview fails because `/src/main.tsx` is missing (white screen/error).

## Decisions, constraints & rationale

- User requested read-only inspection this turn; no code was modified.
- Confirmed absent: form component, submission-result card, any state holding submitted data, and any export/排盘 (chart calculation)/AI/backend/database code.
- Possible recovery path mentioned: Bolt Version History may contain a previous version with the lost code.
- Next likely step (user’s choice): rebuild from scratch (form + result card) or restore via Version History.

## Open questions & assumptions

- Assumption: the form/result-card code was accidentally lost; user may prefer restoring over rebuilding — awaiting their decision.
- Unknown: whether Supabase is intended for persistence of submitted birth data later, or was installed incidentally.
- Unknown: desired scope for future features (chart calculation, export, AI) — user confirmed these should not exist yet.