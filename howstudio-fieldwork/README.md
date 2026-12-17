# HOWstudio Fieldwork

A private, single-user training app for turning app-building, automation, demo, and AI-coding-agent skills into paid implementation work for small and midsize businesses. It has 4 weeks and 12 sessions. Every session follows the same loop: learn → decide → create → review → revise and export → field assignment.

- **Where it lives:** `aiburn-calculator/howstudio-fieldwork/`. It's a self-contained Next.js app. Nothing outside this folder is used or changed.
- **No accounts, hosting, or API key required.** Your work is saved in your browser (localStorage).

## Start it

```bash
cd howstudio-fieldwork
npm install        # first time only
npm run dev        # → http://localhost:3100
```

Production mode: `npm run build && npm start` (also on port 3100).

## Optional: AI coaching

Without a key, the app uses scripted, clearly labelled practice: rules-based rubric checks, a scripted buyer, scripted office hours, and answer keys. To turn on live coaching:

```bash
cp .env.example .env.local
# add ANTHROPIC_API_KEY=...   (optional: FIELDWORK_MODEL=claude-opus-5-5)
npm run dev
```

The key is read only by the server routes in `app/api/coach/*`. It never reaches the browser. Nothing is sent unless you press a "Send for AI coaching" button and confirm a dialog that shows exactly what will be sent. AI feedback is stored and labelled separately from your self-assessment.

## Using it

1. **First screen:** pick a sample case or enter a real opportunity. Partial info is fine. Missing details show up as visible gaps, and your unknowns become open questions in the case notebook.
2. **Today:** shows your next exercise for the active case, capstone progress, and which skills to practice next.
3. **Curriculum:** all 12 sessions with your status per case. Any case can run the full capstone.
4. **Cases:** switch cases at any time. Submissions are saved per case and skill progress counts across all of them.
5. **Practice:** buyer role-play (discovery, pricing pushback, close) and office hours on a saved deliverable.
6. **My work:** every version of every deliverable, with revise links, Markdown export per deliverable or per case, and a JSON backup.
7. **Skills:** a skill counts as *demonstrated* when the rules-based check passes **and** your self-assessment isn't "missing", or when an AI review marks it met. Showing it in two cases gets the top level.

Outreach exercises produce drafts only. The app never sends anything to anyone.

## Editing content (separate from the UI)

| What | Where |
|---|---|
| Sessions: teach, worked example, decision, deliverable template, strong example, common failure, rubric, field assignment, transfer drill | `content/sessions/week1.ts` … `week4.ts` |
| Sample cases: brief, buyer, workflow examples, synthetic records, constraints, exceptions, pricing inputs, case-specific scenarios, role-play facts and objections | `content/cases/*.ts` |
| Skills and problem patterns | `content/skills.ts` |

Text can use `{{tokens}}` such as `{{workflowOwner}}`, `{{baseline}}`, and `{{pilotPrice}}`. They fill in from the active case (see `lib/tokens.ts`). A missing value renders as `[unknown: …]`. Run `npm test` after editing. It checks every session and case for missing parts, bad field references, unknown tokens, invalid answers, and role-play questions that don't reveal their fact.

## Tests

```bash
npm run typecheck
npm test           # 74 unit tests: content validation, rubric, tokens, role-play, office hours, progress, export, storage
npm run dev        # in one terminal
npm run e2e        # in another: 41 browser checks (Playwright/Chromium), desktop + 390px mobile
```

`npm run e2e` writes screenshots to `e2e/screenshots/` and a review page to `review/index.html`. The review page has every screenshot with a notes box, and your notes download as Markdown. Use `BASE_URL=http://localhost:3101 npm run e2e` to test a different server.

## Data and privacy

- All state lives in localStorage under `howstudio-fieldwork:v1`. Back it up from **My work** or **Settings**, and restore or reset from **Settings**.
- Sample cases use synthetic data. The distributor case is inspired by real-world sample-request work but uses fictional companies, people, and numbers.
- The Playmakers reference (playmakersai.com) is treated as public claims: a landing-page screenshot was reviewed, and the paid program was not. `/about` lists what was seen, what is still unconfirmed, and where Fieldwork deliberately differs.

## Moving to Supabase later

Storage sits behind `StorageAdapter` (`lib/storage/adapter.ts`). A sketch is in `lib/storage/supabase.example.ts`. Table:

```sql
create table fieldwork_state (
  user_id uuid primary key references auth.users(id),
  state jsonb not null,
  updated_at timestamptz not null default now()
);
alter table fieldwork_state enable row level security;
create policy "own row" on fieldwork_state for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

The whole app state is one JSON document, so the first migration is one row per user. Split it into tables (submissions, notebooks) only when you need to query across them.

## Project map

```
app/            pages (App Router) + app/api/coach/* (server-only AI routes)
components/     Store (state + storage), Nav, Chat, ConsentModal, NotebookPanel, CaseForm
content/        curriculum, cases, skills — plain typed data
lib/            rubric checks, tokens, progress, role-play + office-hours engines, markdown export, storage
tests/          vitest unit tests        e2e/run.mjs   browser verification
```
