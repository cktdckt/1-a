# Project memory

## Product intent & audience

- Vedic astrology (印度占星) app; user communicates in Chinese, expects step-by-step confirmation and waits for explicit instructions before code changes.
- Phase 1A complete: pure frontend birth info form (name, gender, birth date, birth time, cascading birthplace province/city/county/town, validation, submit, reset) with a "提交结果" card shown below on submit.
- Phase 2A complete: dev-only export-JSON feature gated behind a hidden switch, as a transition toward later backend integration.
- Explicitly out of scope for now: 排盘/chart calculation, AI解读, geocoding, backend API, database, login, payment, maps, sharing.

## Brand personality & voice

- No visual/brand context established yet.

## Visual design & UX direction

- Stack: Vite + React + TypeScript; Tailwind CSS configured — styling via Tailwind.
- Structure: main form and result card live in `src/App.tsx` (no separate form component); cascading picker is `src/components/Combobox.tsx`.
- Result card renders when `submitted` state is non-null; new export button reuses existing button styles, no new layout containers.

## Decisions, constraints & rationale

- Submitted data state: `submitted` (type `SubmittedData`) in `src/App.tsx`; form state is `form`.
- Field names: cascade fields are `province`/`city`/`county` (= district)/`town`; birth date/time are split inputs (`birthYear/Month/Day`, `birthHour/Minute`) joined at submit into `submitted.birthDate` (YYYY-MM-DD) and `submitted.birthTime` (HH:mm).
- Limitation: `submitted` only stores the joined birthplace string; individual cascade values live only in `form`. Export reads singles from `form` and joined value from `submitted` (consistent between submit and reset).
- 2A design: `const SHOW_EXPORT_BUTTON = false` at top of `src/App.tsx` (line 5, annotated as 2A dev switch to delete in 2B); export button "导出数据（开发用）" conditionally rendered only when switch is true and a result exists. With switch off, page must look identical to 1A.
- Export JSON fields fixed: `name`, `gender`, `birthDate`, `birthTime`, `birthPlace` (province/city/district/town, empty strings if missing), `birthPlaceText` (space-joined); 2-space indent; filename `vedic-birth-data-YYYYMMDD-HHmmss.json`; download via Blob + object URL + temp `<a download>`, no backend.
- Fallback: only when switch is on and download throws — readonly JSON textarea + "复制 JSON" button below result card. Reset hides export UI without altering existing reset logic. No localStorage/sessionStorage.
- No existing form fields, styles, copy, dependencies, or file structure may be modified; minimal additive changes only (only `src/App.tsx` touched in 2A).
- Known limitation: reliable detection of blocked downloads isn't possible client-side; fallback triggers only on thrown errors.
- No backend persistence exists; no auth yet. `@supabase/supabase-js` installed but unused (no config/DB setup).

## Open questions & assumptions

- Unknown whether Supabase will be used for persistence in later phases (2B?) or was installed incidentally.
- 2B details not yet specified — presumably real backend integration; the dev switch/button is to be removed then.
- Assumption: user will toggle the switch to `true` manually for testing and back to `false` afterward; currently `false`.
- Future feature scope (排盘/export/AI) beyond backend transition remains undefined.