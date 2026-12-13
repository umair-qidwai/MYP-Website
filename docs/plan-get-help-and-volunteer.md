# Plan: Get Help page and Volunteer page built from Programs

Status: built 2026-12-13 (migration 0021), not yet deployed. Open questions below were settled with the defaults noted. Ships together with the uncommitted "Our Programs menu lists each program"
change (migration 0020).

## Problem

- **Get Help** (header button, `/get-help`, `/services`) redirects to `/programs`, so it opens the same page as Our
  Programs. The old need-first page ("What do you need help with?" tiles, hours, what to bring, the clinic form) was
  archived by migration 0017. Someone in need lands on a directory where most programs are youth and climate programs.
- **Volunteer** (`/volunteer`) is hand-written content imported from the old site. It is not connected to the Programs
  entries and has already fallen behind: The Community Table and Wellness Parents have volunteer forms but are missing.

## Decision

Keep both pages, but make each one a view of the Programs entries instead of hand-written copy. Staff edit a program
once and the directory, its own page, Get Help and Volunteer all update.

- **Volunteer stays a page** (it is linked from the menu, footer, phone menu and about 11 places in content). Pointing
  it at `/programs` is not enough: program cards describe the service to the people who use it, not the volunteer role.
  The page keeps the general application at the top and lists every program that has a volunteer sign-up link
  (`volunteerUrl`), showing `volunteerText` and the sign-up button.
- **Get Help gets its own page again** at `/get-help`, organised by need, listing only the programs marked as help
  services, with the details someone needs before they travel (`access`, `schedule`, `location`, `cost`, `helpText`,
  and the button from `helpLabel` / `helpUrl`).

## Steps

1. **Program field: "Get Help section"** (`shared/collections.ts`). A select field: `Not on Get Help`, `Food`,
   `Healthcare`, `Jobs & English`, `Household goods`, `Family support`. One field both includes a program on Get Help and
   says which need it answers. Category can't do this: Climate Justice Lab is "Environment" but gives out household
   goods, and the Youth programs are not help services.
2. **Collection block: a `show` option** (`shared/blocks.ts`): `directory` (today's behaviour, the default), `help`,
   `volunteer`.
   - `help`: need tiles at the top (jump links), then one section per need with each program's access details and
     help button. Needs with no programs are left out.
   - `volunteer`: cards for every program with a `volunteerUrl`, in directory order, with `volunteerText` and a
     sign-up button. Programs without one are left out.
   - Rendered in `src/public/blocks/Programs.tsx` next to `ProgramDirectory`.
3. **Migration 0021**
   - Set "Get Help section" on the existing entries (see the open question for the exact list). Proposed: pantry and
     Community Table → Food; clinic → Healthcare; MY Pathways → Jobs & English; Climate Justice Lab → Household goods;
     Wellness Parents → Family support.
   - Create the `get-help` page: hero (call button), the `help` collection block, the clinic request form (moved here
     from its own page, or linked), and the "Not sure which program fits?" contact block.
   - Point `/get-help` at the new page (remove the redirect to `/programs`); `/services` redirects to `/get-help`.
   - Rebuild the `volunteer` page: hero, general application, the `volunteer` collection block, then the cards that
     are not programs (Cancer Screening & Prevention Initiative, groups and companies). Back up the old page in
     revisions first, as the other migrations do. Fixes the "helo" typo by replacing that card.
   - Update links: header Get Help button and footer (`/programs` → `/get-help`), and the content links that say
     "Get Help".
4. **Search**: index `/get-help` and the new `/volunteer` (`shared/search.ts`).
5. **Tests**: a content test for 0021 (fields set, pages valid, redirects, can run twice, staff-edited pages left
   alone); e2e: Get Help shows only help programs grouped by need; Volunteer lists every program with a sign-up link;
   adding `volunteerUrl` to a program in the admin makes it appear on Volunteer.
6. **Admin guide** (`docs/admin-guide.md`): how the two pages fill themselves, and the two fields that control them.

## Open questions (answer before building)

1. **Which programs go on Get Help?** The proposal above leaves the youth programs (Leaders Lab, Wellness Warriors,
   Climate Justice Warriors, Youth Garden) off. The old page had a "Youth & family" tile linking to them.
2. **Which general volunteer application is the real one?** The Volunteer page links a Google Form; Get Involved has an
   on-site form whose answers land in Admin → Submissions. Pick one and use it in both places.
3. **Cancer Screening & Prevention Initiative**: part of the clinic, or its own program entry? If its own, it gets a
   page and appears on Volunteer automatically.
