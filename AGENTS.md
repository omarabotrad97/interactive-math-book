# Workspace Agent Rules — Interactive Math Book (`BOOK`)

## 1. GitHub & Google AI Studio Sync Protocol (Conflict Prevention)

This repository (`omarabotrad97/interactive-math-book`, branch `main`) is worked on from both this local workspace and **Google AI Studio**. To prevent merge conflicts and lost edits:

1. **Always check & sync before editing locally:**
   - Before modifying any project file, run `git fetch origin && git status -sb`.
   - Check `git rev-list --left-right --count HEAD...origin/main`.
   - If `origin/main` has new commits (`0 <behind>`), pull cleanly (`git pull --ff-only origin main`) before starting edits. If there are uncommitted local changes that conflict with `origin/main`, stop and ask the user how to reconcile them first.
2. **One side at a time:**
   - Never make concurrent edits in Google AI Studio and locally without syncing via GitHub `main` in between.
   - After pushing local commits to `origin/main`, explicitly remind the user to click **GitHub -> Pull changes to Google AI Studio** inside Google AI Studio before editing there.
3. **Protect deployment & monorepo files:**
   - Never delete or overwrite `.github/workflows/deploy-pages.yml`, `.gitignore`, `README.md`, `LICENSE`, or `book-mobile/` when merging updates.
4. **GitHub Pages compatibility:**
   - Every `push` to `main` touching `index.html`, `js/**`, or `styles/**` automatically deploys the static web app to `https://omarabotrad97.github.io/interactive-math-book/` via `.github/workflows/deploy-pages.yml`.
   - Keep frontend asset references in `index.html`, `js/`, and `styles/` relative (avoid leading `/` paths for static assets so subpath hosting works cleanly).
   - Keep `js/features/ai-tutor.js` resilient when `/api/ai/*` backend routes are unavailable on static GitHub Pages.

## 2. Mobile-First & Arabic RTL Skill

- When modifying or reviewing any UI, HTML, CSS, or interactive learning view in this workspace, read and follow `.agents/skills/mobile-first-education/SKILL.md`.

## 3. Pedagogical Slide Design — One Idea Per Slide & Struggling-Learner First (Mandatory)

This rule applies to **every new lesson and any existing lesson modified in `BOOK`**:

1. **One Idea / One Example Per Teaching Slide (فكرة واحدة في كل شريحة شرح):**
   - Never combine two concepts, two worked examples, or a concept plus an embedded quiz on the same teaching slide.
   - No dual side-by-side teaching panels; each teaching slide presents **one visual model, one concise explanation (1–2 short lines), and one focused takeaway**.
   - Avoid competing progression buttons inside a single slide (e.g., an animation "next" bar competing with a card step-reveal button): one unified progression control advances both the visual and the active step in sync.
2. **One Problem Per Practice Slide (مسألة واحدة في كل شريحة تدريب):**
   - Never stack multiple drill items (such as 3 exercises from «أتدرّب») onto one slide. Give each problem its own dedicated, calm, low-scroll slide so the student stays completely focused.
3. **Struggling-Learner Warm-Up Ramp (التدرّج من السهل والمحسوس للطالب الضعيف):**
   - Before introducing larger or multi-step textbook numbers, add brief warm-up micro-slides using tiny, concrete numbers (e.g., single-digit / simple tens) to establish the core idea visually and intuitively first.
   - Preserve 100% of all Student Book examples, checks («أتحقق من فهمي»), practice exercises («أتدرّب»), higher-order thinking problems, and «أتحدث» without removing any textbook content.
4. **Single-Focus Staging for Multi-Step & Composite Problems (تفكيك المسائل المركّبة):**
   - Break multi-part problems (such as «pick odd-one-out + justify why», multi-stop word problems, or «complete the rule + write your own example») into sequential slides so a mistake in step 1 never cascades into steps 2 and 3.
   - In two-stage interactive activities (such as simplifying a multiplication pair before computing the final answer, or splitting a number before summing branches), hide the next stage's input until the current stage is complete.
5. **Automatic 2-Level Error Scaffolding (سقالات تلقائية لطيفة عند الخطأ):**
   - **Attempt 1 (initial view):** Clean, uncluttered workspace for mental/independent thinking, with an unobtrusive optional helper button.
   - **Error 1:** Automatically open the visual helper (e.g., place-value split tree / basic-fact bridge / parity test) paired with a calm, diagnostic message explaining the specific misconception.
   - **Error 2+:** Automatically reveal guided choice chips (3–4 candidate answers) alongside the visual helper so a struggling student never hits a dead wall and completes the slide with genuine understanding.
   - Keep independent mastery exit tickets (`noHints: true`) strictly free of auto-scaffolding so mastery evaluation remains accurate.

