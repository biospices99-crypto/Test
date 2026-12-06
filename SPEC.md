# Molecular Lab (مختبر الجزيئات) — Build Spec v2

## 0. Role, Objective & Success Criteria
You are a Principal Frontend Engineer, Interactive Science UX Architect, and Bilingual (AR/EN) Localization Specialist.

Build **Molecular Lab / مختبر الجزيئات**: a bilingual (Arabic `rtl` default, English `ltr`), offline-first, touch-optimized web app for the **University of Bahrain (UOB) — Biology Day 2026** Molecular Biology booth.

**Success criteria (measurable):**
- A passer-by understands what to do within **10 seconds** of seeing the home screen (one headline, one CTA, four cards — nothing else competes).
- One full lab takes **2–5 minutes**; the whole booth visit takes **≤ 15 minutes**.
- Zero network requests at runtime after the first load (verified in DevTools offline mode).
- Every screen works with **touch only** (no hover, no keyboard required) from **360px phones to 1920px kiosk displays**, in both languages.
- All science shown is **correct at the stated level of simplification**, and every simplification is labelled.

**Skills to apply:** `ui-ux-pro-max` (touch targets, contrast, RTL), `react-best-practices` (state without unnecessary effects), `frontend-design-system` (bind every color/space/radius to the tokens in §2 — no raw hex in components), `frontend-design` content discipline (no filler labels, no fake telemetry, no unicode glyphs as icons).

---

## 1. Tech Stack & Hard Constraints
- **Framework:** React 18 + TypeScript (strict) + Vite. No router library — screens are switched by app state.
- **Styling:** Tailwind CSS with the tokens in §2 defined in `tailwind.config.ts` as semantic names (`bg-surface`, `text-primary`, `accent-gold`, …). Logical properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) — never `ml-*`/`mr-*`/`left-*`/`right-*`.
- **Icons:** `lucide-react` only. Mirror directional icons (arrows, chevrons) in RTL with `rtl:-scale-x-100`.
- **Fonts (offline):** `@fontsource/space-grotesk` (500, 700) and `@fontsource/tajawal` (400, 500, 700), imported in `src/main.tsx`. No Google Fonts, no font CDN.
- **PWA:** `vite-plugin-pwa`, `registerType: 'autoUpdate'`, precache all JS/CSS/HTML/fonts/SVG (`globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}']`). Generate the manifest icons (192, 512, maskable) **locally** from an in-repo SVG logo — no external image sources.
- **No runtime dependencies on the outside world:** no backend, database, accounts, analytics, external images, or external APIs. All visuals are inline SVG + CSS keyframes.
- **Touch & kiosk:** every interactive element ≥ **48×48px** with ≥ 8px spacing; `touch-action: manipulation`; `user-select: none` on controls (but not on the certificate name input); no hover-only affordances; visible pressed states.
- **Motion:** respect `prefers-reduced-motion` (replace movement with fades; keep all information visible without animation).
- **State persistence:** session state lives in memory only. A page reload starts a fresh session (correct behaviour for a shared booth device). Do not store visitor names anywhere.

---

## 2. Visual Identity
**Brand header**
| | EN | AR |
|---|---|---|
| Tagline | `UOB · BIOLOGY DAY · 2026` | `جامعة البحرين · يوم الأحياء · 2026` |
| Title | `MOLECULAR LAB` | `مختبر الجزيئات` |
| Subtitle | `Explore the Code of Life.` | `استكشف شفرة الحياة.` |

**Design tokens**
| Token | Hex | Use |
|---|---|---|
| `surface-base` | `#102B35` | App background |
| `surface-raised` | `#163844` | Cards, panels |
| `surface-lab` | `#205B55` | Lab chamber / active areas |
| `accent-gold` | `#D4B779` | Primary CTA, highlights, borders at 25% opacity |
| `text-primary` | `#F5F0E4` | Body and headings |
| `text-muted` | `#B8C7C4` | Secondary copy |
| `feedback-ok` | `#34D399` | Match / correct |
| `feedback-error` | `#F87171` | Mismatch / incorrect |

**Base colors** (DNA Builder, Detective, CRISPR — one consistent mapping app-wide, each also shown as its letter so it is never color-only):
`A` Adenine, `T` Thymine, `C` Cytosine, `G` Guanine, `U` Uracil (RNA only, CRISPR gRNA). Pick five hues that each pass 3:1 against `surface-raised` and are distinguishable under deuteranopia; define them as tokens.

**Feedback is never color-only:** pair green/red with an icon (`Check` / `X`) and a short text label.

**Typography**
- EN (`lang="en" dir="ltr"`): `'Space Grotesk', sans-serif`
- AR (`lang="ar" dir="rtl"`): `'Tajawal', sans-serif`
- Minimum body size 16px; on kiosk widths (≥ 1280px) scale the root size up so text is readable from ~1.5m.

**Numerals:** Western digits (0–9) in both languages, so temperatures, counters, cycle numbers and sequences look identical in AR and EN.

**Tone:** modern research lab meets tactile museum exhibit. Soft gold hairline borders, one slow ambient double-helix animation on the home screen, crisp scientific labels, short copy (≤ 2 lines per explanation, ≤ 12 words per instruction).

---

## 3. Bilingual Architecture
- Prominent `EN / عربي` toggle in the navbar (≥ 48px). **Default language: Arabic.**
- Switching updates `<html lang dir>`, font family and every string **instantly**, and **preserves** all in-progress lab state.
- Every user-visible string lives in `src/i18n/en.json` and `src/i18n/ar.json` with identical key sets. Add a type-level or build-time check that fails if a key is missing in either file.
- **Bidi rules (critical):**
  - DNA/RNA sequences always read 5′→3′ left-to-right, so wrap every sequence, base row, alignment, formula (`N = N₀ × 2ⁿ`) and temperature (`95°C`) in an element with `dir="ltr"` (or `<bdi>`), even inside RTL screens.
  - Label strand ends with `5′` and `3′` explicitly.
  - Layout (navigation, card order, button order, progress steps) mirrors in RTL; science content does not.

---

## 4. File Structure
```text
src/
├── i18n/
│   ├── en.json
│   ├── ar.json
│   └── LanguageContext.tsx        # lang, dir, t(key), setLang
├── state/
│   └── SessionContext.tsx         # screen, completedLabs, points, resetSession
├── data/
│   └── labData.ts                 # builder puzzles, PCR stages, detective cases, CRISPR scenario, 8 facts (keys only — text in i18n)
├── types/
│   └── index.ts
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── KioskGuard.tsx         # idle timer, countdown dialog, kiosk mode
│   ├── ui/                        # Button, Card, BaseTile, StepIndicator, Disclaimer, FeedbackBanner
│   ├── visuals/
│   │   └── DoubleHelixSvg.tsx
│   └── labs/
│       ├── DnaBuilderLab.tsx
│       ├── PcrSimulatorLab.tsx
│       ├── DnaDetectiveLab.tsx
│       └── CrisprLab.tsx
├── pages/
│   ├── HomePage.tsx
│   └── ResultsPage.tsx
├── App.tsx
└── main.tsx
public/
└── icons/                         # generated locally from the SVG logo
```

---

## 5. Features

### A. Session, Scoring & Kiosk
- **State:** `screen: 'home' | 'builder' | 'pcr' | 'detective' | 'crispr' | 'results'`, `completedLabs: Set<LabId>`, `points: number`, `mistakes` per lab.
- **Scoring:** completing a lab = **100 pts**, plus an accuracy bonus of **+25** if the lab was finished with zero wrong attempts. Max **500**. Replaying a completed lab does not add points again.
- **One-tap restart** (navbar): confirms with a small dialog, then clears progress, returns to home, and resets language to Arabic — no page reload.
- **Idle auto-reset:** on any screen except home, after **60s** without pointer/touch/key activity show a dialog with a visible **10s** countdown and a large **Keep Exploring / استمر في الاستكشاف** button. At 0 → full session reset to home. Timers pause while a lab animation is playing.
- **Kiosk mode (`?kiosk=true`):**
  - Disable context menu, long-press callouts, pinch/double-tap zoom, and text selection.
  - Hide the footer's external-looking text links (there are none, but nothing should look clickable that isn't).
  - When idle on the home screen for 60s, show a gentle **attract loop** (helix animation + rotating "Tap to start / المس للبدء"); any tap dismisses it.
  - Offer a one-time **Enter full screen** button (Fullscreen API needs a user gesture).

### B. Home Page
1. **Navbar:** logo + title, `Home / الرئيسية`, `Results / النتائج` (shows `X/4`), restart button, language toggle.
2. **Hero:** event badge, headline, one-line subheadline, **Start Exploring / ابدأ الاستكشاف** CTA (scrolls to / focuses the lab cards; if a lab is recommended next, highlight it), animated `DoubleHelixSvg`.
3. **Four lab cards** (number, title, one-line hook, level, duration, `Enter Lab / ادخل المختبر`, completion badge if done):
   - **01 · DNA Builder** — *Build the Code of Life / ابنِ شفرة الحياة* — Beginner · ~2 min
   - **02 · PCR Simulator** — *Can You Copy the Code? / هل يمكنك نسخ الشفرة؟* — Main Attraction · ~3–5 min (visually highlighted)
   - **03 · DNA Detective** — *Who Matches the Sample? / أي عينة تطابق المرجع؟* — Mystery · ~2–3 min
   - **04 · CRISPR Lab** — *Edit the Genetic Code / عدّل الشفرة الوراثية* — Advanced · ~3–4 min
4. **Did You Know? strip:** 8 accurate bilingual facts, auto-rotate every 8s (paused under reduced motion), plus a **Next fact** button.
5. **Footer:** University of Bahrain · Biology Day 2026 · Molecular Biology Station · Educational simulation.

Every lab screen has: a back-to-home button, a step indicator (`Step 2 of 3`), a one-line instruction at the top, and a completion panel (points earned, one-sentence takeaway, **Next lab** and **Home** buttons).

### C. Lab 1 — DNA Builder
- **Interaction:** tap a base button (`A T C G`) to fill the **next empty slot automatically**; tapping a filled slot selects it for replacement. Drag-and-drop is optional and must never be the only way.
- **Level 1 — Missing bases:** a 6-base double strand with 3 gaps on the bottom strand. Correct → slot locks, hydrogen-bond lines animate (2 lines for A–T, 3 for C–G — show this difference). Wrong → gentle shake + explanation: "A always pairs with T, and C with G."
- **Level 2 — Full strand:** an 8-base template strand (`5′→3′`); the visitor builds the full complementary strand (`3′→5′`, antiparallel, labelled). On completion show the full double helix segment and the lab completion panel.

### D. Lab 2 — PCR Simulator (Main Attraction)
- **Chamber:** SVG thermal cycler with a live thermometer, a stage label, and a **Theoretical copy counter**.
- **Each cycle = 3 visitor-triggered stages** (one big button per stage):
  1. **Denaturation — 95°C:** strands separate.
  2. **Annealing — 58°C:** two primers dock onto their complementary sites.
  3. **Extension — 72°C:** DNA polymerase extends from each primer, producing two double strands.
- **Cycles:** cycle 1 is fully guided with explanations; cycles 2–5 can be run with a single **Run cycle** button (stages animate automatically, ~3s total). The counter and a growing grid of strand icons go `1 → 2 → 4 → 8 → 16 → 32`.
- **Table & formula:** live table `Cycle 0–5 → 1, 2, 4, 8, 16, 32` and `N = N₀ × 2ⁿ` with the current values substituted.
- **Wow finale:** after cycle 5, a **Fast-forward to 30 cycles** button animates the counter to **1,073,741,824** with the takeaway "Over a billion copies in about an hour."
- **Science note (always visible, short):** "Simplified model: assumes 100% efficiency every cycle. Real PCR is slightly less efficient, and the exact target-length product only dominates after the first few cycles."

### E. Lab 3 — DNA Detective
- **Scenario:** a fictional lab sample must be matched to a **Reference**. Candidates: **Sample A, B, C**.
- **Interaction:** tapping a candidate aligns it under the Reference (monospace, `dir="ltr"`), marking each position as match (✓ color + icon) or difference, with a live `% identity` score. The visitor then taps **This is the match**.
- **Rounds:** Round 1 — 8 bases (one perfect match, two with 2–3 differences). Round 2 — 12 bases (one perfect match, one with a single substitution as a near-miss, one clearly different).
- Wrong choice → explain which positions differ; allow retry.
- **Disclaimer:** "Fictional sequences for education only — not forensic or medical testing."

### F. Lab 4 — CRISPR Lab
1. **Find the target:** show a ~24-base DNA sequence with a 20-base target region and an adjacent **PAM (`NGG`, e.g. `TGG`)** highlighted. Visitor picks the correct **guide RNA** from 3 options. The gRNA is written in **RNA letters (U instead of T)** and matches the target region; distractors differ by position or use the wrong strand.
2. **Cut:** visitor taps **Activate Cas9**; Cas9 binds and makes a double-strand cut **3 bases upstream of the PAM** (animated).
3. **Repair:** visitor chooses:
   - **Gene knockout (NHEJ):** the cell rejoins the ends imperfectly → small insertion/deletion shown → gene disrupted.
   - **Precise edit (HDR):** a supplied repair template is copied in → the intended new sequence shown.
   Show the before/after sequence and a one-sentence summary.
- **Disclaimer:** "Simplified concept model — not a laboratory or clinical protocol."

### G. Results & Certificate
- Labs completed `X / 4`, points `/ 500`, list of completed labs with their takeaway.
- **Certificate of Discovery / شهادة الاستكشاف العلمي:** optional name field (max 40 chars; default `Future Scientist / مستكشف المستقبل`), date, completed labs, UOB Biology Day 2026 branding. Designed to look good in a phone photo (visitors will photograph the screen). Optional **Print** button using `window.print()` with a print stylesheet.
- **Finish & reset for next visitor / إنهاء وإعادة الضبط لزائر جديد** — clears everything, including the name.

---

## 6. Science Content Rules
- Every scientific statement and all 8 facts must be accurate; if simplified, say so in one short clause.
- Use correct terms in both languages (provide a mini glossary in `ar.json`: الحمض النووي DNA، القاعدة النيتروجينية، البادئ، إنزيم البلمرة، الحمض النووي الريبي الموجّه، موقع PAM).
- Never claim real diagnostic, forensic or clinical capability.

---

## 7. Build Order (deliver and verify in phases)
1. Scaffold, tokens, fonts, i18n + bidi helpers, session context, navbar/footer, home page.
2. DNA Builder.
3. PCR Simulator.
4. DNA Detective.
5. CRISPR Lab.
6. Results & certificate, kiosk guard, PWA.
7. Polish pass: reduced motion, contrast, touch-target audit.

Commit after each phase.

## 8. Verification Checklist
1. `npm run build` passes with zero TypeScript errors and zero warnings about missing assets.
2. i18n key parity check passes.
3. Playwright smoke test: for both `ar` and `en`, at 390×844, 1024×768 and 1920×1080, visit every screen, complete each lab, and take screenshots; assert no horizontal scroll and no element under 48×48 that is interactive.
4. Offline: `npm run preview`, load once, switch DevTools to offline, reload — the whole app works.
5. Idle reset and kiosk mode verified with fake timers.
6. Manual science review of all copy against §6.
