# Aviyan Bay Area FC — Aviyan Bay Cup 2027 Web App Plan

Status: DRAFT for review. No code written yet.

## 1. Goal

Web app for Aviyan Bay Area FC (ABAFC) to run the **Aviyan Bay Cup 2027**:

- Teams register one by one, each with its players.
- Admin draws the teams and generates the **tie-sheet** (fixtures).
- Admin records match results and goal scorers.
- Public site shows fixtures, results, standings, and **top goal scorers**.

## 2. Facts from the posters

| Item | Value |
|---|---|
| Club | Aviyan Bay Area FC (logo: ABAFC, orange/navy/white) |
| Tournament | Aviyan Bay Cup 2027 |
| Dates | March 6 & 7, 2027 |
| Categories | Open, 35+, 40+ |
| Entry fee | $750 per team |
| Venue | MLK Soccer Field, Richmond, CA |
| Registration close | Feb 21, 2027 |
| Tie-sheet (draw) | Feb 26, 2027, at Tipsy Yeti Restaurant & Bar, 2512 San Pablo Ave, Berkeley, CA 94702 |

Brand: use logo colors (orange `#F7931E`-ish, navy `#1B2433`-ish, off-white) for theme.

## 3. Users and roles

| Role | Can do |
|---|---|
| **Public** | View teams, players, fixtures, results, standings, top scorers, tie-sheet. |
| **Captain** (per team) | Register own team, add/edit own players before registration closes. |
| **Admin** (club organizer) | Everything: approve teams, mark fee paid, run draw, publish tie-sheet, enter results and goals. |

Login: Supabase Auth, email magic link (no passwords to manage). Admin accounts are seeded manually and get `role = ADMIN` in the `User` table. The `User.id` equals the Supabase auth user id.

## 4. Core features

### 4.1 Team registration (one by one)
- Captain creates team: team name, category (Open / 35+ / 40+), captain name, phone, email, optional team logo.
- Team starts as `pending`. Admin approves → `approved`.
- Entry fee tracking: `unpaid` / `paid` (admin marks it manually; no online payment in v1).
- Registration locked automatically after Feb 21, 2027 (admin can reopen).

### 4.2 Player registration (per team)
- Add players one at a time (or CSV paste later): full name, jersey number (unique per team), position, date of birth, phone/email (optional).
- Age rule check: 35+ category → player must be 35+ on match day (Mar 6, 2027); 40+ → 40+. Open → no limit.
- Roster limits: min/max players per team (**default: 11 min, 18 max** — confirm).
- A player belongs to one team per category.

### 4.3 Draw and tie-sheet
- Admin picks a category and runs the draw: teams split into groups (default: groups of 4), random seeded draw, saved so it can be re-run only by admin.
- Generates the fixture list per group (round robin) with match number, date, time, pitch/slot.
- Tie-sheet view on web + downloadable PDF, with club logo, tournament header, venue and date.
- Draw is a one-time publish action; re-draw needs explicit admin confirmation.

### 4.4 Match results and goal scorers
- Admin opens a fixture → sets status `scheduled` / `live` / `finished`.
- Enter score and goal events: player, minute, type (normal / penalty / own goal). Own goal credits the opposing team but not as a scorer on the stats table.
- Score is the sum of goal events (single source of truth).
- Edit history kept (who changed what, when) so mistakes can be traced.

### 4.5 Stats
- **Top goal scorers**: per category, plus overall. Ties share the same rank.
- Team standings per group: P, W, D, L, GF, GA, GD, Pts. Tie-break: points → GD → GF → head-to-head (later).
- Fixtures and results page, filterable by category, date, and team.

## 5. Tech stack (proposed)

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | One codebase for public pages and admin. |
| UI | Tailwind CSS + shadcn/ui | Fast, clean tables and forms. |
| DB | PostgreSQL (Neon or Supabase) | Relational data: teams → players → matches → goals. |
| ORM | Prisma | Typed schema and migrations. |
| Auth | Supabase Auth (email magic link) | Same vendor as the database; no password handling. |
| Email | Supabase built-in SMTP for magic links (custom SMTP later if needed) | No separate email provider in v1. |
| PDF | `@react-pdf/renderer` or Puppeteer print of tie-sheet page | Tie-sheet download. |
| Hosting | Vercel | Simple deploys. |
| Tests | Vitest (logic: draw, standings, top scorers) + Playwright (registration and results flow) | Core logic must be right. |

## 6. Data model (draft)

- `Tournament` (id, name, year, startDate, endDate, regCloseAt, venue)
- `Category` (id, tournamentId, name: OPEN | 35_PLUS | 40_PLUS, minAge)
- `Team` (id, categoryId, name, captainUserId, status: PENDING | APPROVED | REJECTED, feeStatus: UNPAID | PAID, logoUrl, groupId?)
- `Player` (id, teamId, fullName, jerseyNumber, position, dateOfBirth, contact)
- `Group` (id, categoryId, name: A, B, C…)
- `Match` (id, groupId, homeTeamId, awayTeamId, scheduledAt, pitch, status, homeScore, awayScore)
- `Goal` (id, matchId, playerId, teamId, minute, type: NORMAL | PENALTY | OWN_GOAL)
- `User` (id, email, role: PUBLIC_CAPTAIN | ADMIN) — captain linked to teams
- `AuditLog` (id, userId, action, entity, entityId, before, after, createdAt)

## 7. Pages

Public:
- `/` home (logo, dates, venue, countdown, links)
- `/teams` and `/teams/[id]` (roster)
- `/fixtures` (per category, per group)
- `/standings`
- `/scorers` (top goal scorers)
- `/tiesheet` (view and PDF)

Captain:
- `/register` (create team)
- `/my-team` (edit team, manage players)

Admin:
- `/admin/teams` (approve, fee status)
- `/admin/draw` (run draw per category, publish tie-sheet)
- `/admin/matches` (enter results and goals)

## 8. Phases

| Phase | Deliverable | Done when |
|---|---|---|
| 0 | Confirm open questions (section 9) | Answers recorded in this doc. |
| 1 | Project scaffold, DB schema, auth, seed data (3 categories, 1 tournament, admin user) | App runs locally, migrations apply. |
| 2 | Team + player registration (captain flow), admin approval, deadline lock | Can register a full team of players end to end. |
| 3 | Draw engine + groups + fixture generation + tie-sheet page and PDF | Draw of a sample category produces valid tie-sheet. |
| 4 | Match results + goal entry (admin) with audit log | Score equals goal count; edits logged. |
| 5 | Standings, top scorers, public fixtures/results pages | Sample tournament data shows correct tables and scorers. |
| 6 | Polish (branding, mobile layout), tests, deploy to Vercel, backup plan | Test suite green, live URL shared with admin. |

Tournament is Mar 6–7, 2027; Phase 3 must finish before the Feb 26, 2027 draw.

## 9. Open questions (CONFIRMED: all defaults below accepted)

1. Roster size: min 11, max 18 per team? (default: yes)
2. Group size for draw: groups of 4? Knockout stage after groups? (default: groups of 4, knockout bracket generated after groups — confirm.)
3. Can one player register in more than one category? (default: no)
4. Should the public see team registrations before approval? (default: no, only approved teams)
5. Is the tie-sheet draw public on the web or admin-only until Feb 26? (default: published by admin on draw day)
6. Team logos: upload required or optional? (default: optional)
7. Payments: manual "paid" marking only in v1? (default: yes)
8. Language: English only? (default: yes)

## 10. Risks

- Age check depends on correct DOB entry; add clear error + admin override with reason.
- Draw fairness: store seed and result so draw can be shown/audited.
- Match-day updates from the field: keep the entry form fast on mobile.
- Single admin bottleneck on tournament days: allow 2–3 admins.

## 11. Next step

Answer section 9 (or say "defaults ok"), then start Phase 1.
