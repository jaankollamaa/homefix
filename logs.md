# HomeFix development log

Activity log for the HomeFix project (Household Maintenance and Repair Tracker). Newest entries are at the bottom.

## 2026-11-09 – Project setup and README
**Phase:** 1 – Project Setup and Planning
**What I did:**
- Checked that the GitHub repository `jaankollamaa/homefix` exists and contains the README project plan.
- Reviewed the README against the assignment and fixed it: full project name everywhere, removed the "warranties" mention (it is a future feature), added a note about LocalStorage limitations and changed the status to "In development".
- Created the project skeleton: `css/`, `js/`, `js/views/`, `docs/screenshots/`, empty source files and a `.gitignore`.
- Updated the `.gitignore` after learning what it does.
**Files changed:** README.md, .gitignore, index.html, css/styles.css, js/*.js, js/views/*.js
**Decisions and why:**
- Plain HTML, CSS and JavaScript with no framework, because it suits my beginner level and teaches the fundamentals.
- Code split into layers (views, data operations, storage, validation) so no single file gets huge.
- Data kept as three linked lists (appliances, tasks, repairs) connected by IDs.
- Overdue status will be calculated from the due date and never saved, so it can't become outdated.
**Problems and fixes:** Git warned that LF would be replaced by CRLF. This is normal on Windows and harmless.
**Tested:** Not applicable (setup only).
**What I learned:** What `.gitignore` does, the difference between `git commit` and `git push`, and the risks of LocalStorage.
**Next:** Build the layout and navigation (Phase 2).

## 2026-11-09 – Layout, navigation and dark mode
**Phase:** 2 – User Interface
**What I did:**
- Built the app layout: a sidebar on desktop that becomes a bottom bar on mobile.
- Added navigation between Dashboard, My Appliances, Maintenance and Repair History using the URL hash (for example `#appliances`), with placeholder pages.
- Added a sun/moon slider switch for dark mode that remembers my choice.
**Files changed:** index.html, css/styles.css, js/main.js, js/theme.js, js/views/dashboard.js, js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js
**Decisions and why:**
- Hash-based navigation keeps refresh and the back button working and works on GitHub Pages without a server.
- All colors are CSS variables, so dark mode only needs a second set of values.
- A tiny script in the page head sets the theme before the page is drawn, to avoid a white flash.
- Route names are checked with `Object.hasOwn` so odd URLs like `#constructor` fall back to the dashboard.
**Problems and fixes:** None noted.
**Tested:** Manual checks in the browser only (no automated tests).
**What I learned:** CSS grid and media queries, ES modules, and how the `hashchange` event works.
**Next:** Appliance management (Phase 3).

## 2026-11-13 – Appliance management
**Phase:** 3 – Appliance Management
**What I did:**
- Built the appliance form: add, edit and delete, with validation. Only the name is required, because details like the manufacturer are often unknown.
- Added a category dropdown with common household items plus an "Other" option where I can type my own (for example a vinyl player).
- Added appliance cards, an empty state and success and error messages.
- Added a delete confirmation that asks whether I have actually got rid of the appliance.
- Appliances are saved in LocalStorage and still there after a refresh.
**Files changed:** js/constants.js (new), js/storage.js, js/utils.js, js/store.js, js/validation.js, js/views/appliances.js, css/styles.css
**Decisions and why:**
- Data is saved before the screen is updated, so I never see data that was not really saved.
- If saved data is corrupted, a backup copy is kept before it can be overwritten.
- User-typed text is inserted with `textContent`, never `innerHTML`, to prevent HTML injection.
- The native `<dialog>` element is used for the delete confirmation because it is accessible and needs no library.
- Deleting an appliance will also delete its tasks and repairs later, so no records point to something that no longer exists.
**Problems and fixes:** No problems found during manual testing.
**Tested:** I tested adding, editing, deleting and refreshing manually and confirmed everything works. No automated tests yet.
**What I learned:** Form handling in JavaScript, `try/catch` around `JSON.parse`, spread syntax for copying objects, and why user input must never be inserted as HTML.
**Next:** Maintenance tracking (Phase 4): tasks, due dates, overdue status and completion.

## 2026-11-13 – Added the activity log
**Phase:** Documentation
**What I did:**
- Created this `logs.md` file for the school homework.
- Added an activity logging requirement to the project instructions.
**Files changed:** logs.md
**Decisions and why:**
- The log lives in the repository root, so it is versioned together with the code.
- Entries are written in the first person at the end of each work session, so they can later be reused for daily summaries or blog posts.
**Problems and fixes:** None.
**Tested:** Not applicable.
**What I learned:** How to keep a development diary that can later become blog posts.
**Next:** Start Phase 4 and submit the repository link in Kriit.

## 2026-11-13 – Project review and summary
**Phase:** Documentation
**What I did:**
- Wrote a full summary of Phases 1 to 3 covering Git and GitHub, the project architecture, the navigation and dark mode, appliance management and the limits of LocalStorage.
- Listed what has been tested manually and what has not.
- Wrote self-check questions to revise the concepts.
**Files changed:** none (documentation only)
**Decisions and why:** I want to understand the code, not just generate it, so I reviewed every concept used so far before starting the next phase.
**Problems and fixes:** None.
**Tested:** Not applicable.
**What I learned:** How the layers fit together, why user input must never be inserted as HTML, and why derived values are calculated instead of stored.
**Next:** Phase 4, maintenance tracking.

## 2026-11-16 – Dev Diary page and Windows 95/98 redesign
**Phase:** Extra features
**What I did:**
- Added a "Dev Diary" item to the navigation, below Repair History, with a page that loads `logs.md` and shows the entries newest first.
- Wrote a small Markdown renderer for headings, lists, bold text and code, so the diary displays nicely.
- Restyled the whole app to look like Windows 95/98: teal desktop, gray application window, navy title bars and raised and sunken 3D bevels.
- Turned card headings into title bars, so appliance cards, forms, diary entries and the delete dialog look like small windows.
- Kept dark mode as a charcoal variant, made the window title show the current page, and turned the mobile bottom bar into a taskbar.
**Files changed:** index.html, js/main.js, js/views/diary.js, js/markdown.js, css/styles.css
**Decisions and why:**
- `logs.md` stays the single source of truth, so the diary page updates whenever I add an entry.
- A small custom Markdown renderer instead of a library: no new dependency, and it builds elements with `textContent`, so file content can never run as HTML.
- The diary view writes into its own section, so a slow download can't overwrite another page if I navigate away.
- The redesign is almost entirely CSS. The page views did not change, which shows why structure and styling are kept separate.
- The 3D bevels are built from CSS variables, so both themes recolor them automatically.
- System fonts only, to avoid an external dependency.
- The content scrolls inside the window, so the sidebar and the dark mode switch always stay visible.
- The Dev Diary styles were folded into the new stylesheet.
**Problems and fixes:** `git push` was rejected ("fetch first") because GitHub had a commit that I did not have locally (the README edit from 14 November). I fixed it by pulling and merging before pushing again. No problems found during manual testing.
**Tested:** I went through the manual test checklists for the diary page and the redesign (navigation, light and dark mode, error handling, mobile layout) and everything worked. No automated tests yet.
**What I learned:** How `fetch` and `async`/`await` work, why a request can finish after I have left the page, why browsers block `fetch` on `file://` addresses, how CSS `box-shadow` can create 3D bevels, why grid rows need `minmax(0, 1fr)` for inner scrolling, why the order of CSS rules matters, why a push gets rejected when local and remote history differ, and why `git push --force` is dangerous.
**Next:** Return to Phase 4, maintenance tracking.

## 2026-11-16 – Published links and first completion criterion
**Phase:** Documentation
**What I did:**
- Added links to the live app and the Dev Diary page (GitHub Pages) at the top of the README.
- Ticked the first completion criterion: users can add, edit and delete appliances.
**Files changed:** README.md, logs.md
**Decisions and why:**
- The live links are at the top of the README so visitors see the working app first.
- I only ticked the criterion that is fully met. The persistence criterion stays open until tasks and repairs are saved too.
**Problems and fixes:** None.
**Tested:** I opened the published site and checked that the new version is live.
**What I learned:** That Markdown checkboxes use `[x]`.
**Next:** Phase 4, maintenance tracking.

## 2026-11-17 – Maintenance tracking
**Phase:** 4 – Maintenance Tracking
**What I did:**
- Built the Maintenance page: add, edit and delete tasks for an appliance, with a title, an optional description and a due date.
- Tasks are shown in Overdue, Upcoming and Completed windows, sorted by date, with status badges and text like "3 days overdue".
- Added "Mark as done" (completes with today's date), "Reopen", and a "Completed on" field when editing a completed task.
- Showed a friendly prompt with a link when there are no appliances yet.
- Moved shared form pieces and the confirmation dialog into two new files, and updated the appliance page to use them.
- Changed all displayed dates to dd-mm-yyyy and replaced the browser date pickers with text boxes that use the same format.
- Aligned the README implementation plan with the nine-phase roadmap, and ticked the completion criteria that are met.
**Files changed:** js/status.js, js/store.js, js/validation.js, js/utils.js, js/form-helpers.js (new), js/dialog.js (new), js/views/maintenance.js, js/views/appliances.js, css/styles.css, README.md
**Decisions and why:**
- A task only stores its due date and completion date. Its status is calculated each time from today's date, so it can never become outdated.
- The status logic is a pure function that receives today's date as a parameter, which makes it easy to test later.
- Time zones: "today" is taken in my local time zone, and days are counted with `Date.UTC` on the date parts, so daylight saving can't change the result.
- The store checks that a task's appliance exists, so the rule does not depend on the form.
- Shared helpers were extracted before the third form (repairs) to avoid copying the same code three times.
- Dates are stored as YYYY-MM-DD and only converted for display, so sorting and the overdue check keep working.
- Browsers draw date pickers in their own language format, which code cannot change. The text boxes accept dd-mm-yyyy (also with dots or slashes, or eight digits) and convert it to the stored format before validation. The trade-off is that there is no calendar pop-up.
- The README had six broad stages while I was building in nine phases, so I rewrote its plan to match the roadmap.
**Problems and fixes:**
- The browser's date picker showed mm/dd/yyyy even though the rest of the app showed dd-mm-yyyy. I replaced the pickers with text boxes.
- The README stages did not match the phases I was following, so I rewrote the implementation plan.
**Tested:** I went through the manual checklist for the maintenance page (grouping, overdue wording, completing and reopening, editing, deleting, deleting an appliance with tasks, persistence, dark mode and mobile) and everything worked. The new date text boxes were not tested yet when this was written; I tested them later in the live-site test list and they worked.
**What I learned:** Pure functions, why subtracting local dates is unreliable, the difference between how data is stored and how it is displayed, why browser date pickers follow the browser's language, sorting and grouping arrays, `Map` as a lookup table, and when duplicated code should be extracted.
**Next:** Phase 5 – Repair History.

## 2026-12-12 – New visual style and a debugging lesson
**Phase:** Extra feature
**What I did:**
- Replaced the Windows 95/98 look because I did not like it. My first replacement, a "workshop" style with a paper background, ink outlines and orange accents, was not to my taste either.
- Restyled the app to match my portfolio site: near-black navy background, purple-to-blue gradient accents, a sticky top navigation bar with a gradient logo mark, rounded cards, pill-shaped buttons and tags.
- Kept a light theme and a dark theme, and gave mobile a bottom tab bar with icons.
- Built a temporary debug page that shows which version of each file the server sends and whether every JavaScript module loads.
**Files changed:** index.html, js/main.js, css/styles.css, README.md
**Decisions and why:**
- The look is controlled almost entirely by CSS. The page scripts did not change, which again shows why structure and styling are kept separate.
- For the second redesign only the stylesheet changed. CSS alone turned the sidebar into a top bar, so the HTML and JavaScript stayed the same and the files could not get out of sync again.
- Colors, gradients and shadows are CSS variables, so both themes share the same rules.
- Status badges use tinted backgrounds with readable text colors in both themes.
- Labels on the mobile tab bar are hidden visually but stay readable by screen readers.
**Problems and fixes:**
- After the first redesign the page was blank and the menu did not work. The cause was that copy and paste did not work in VS Code, so the old files stayed in place and the new files no longer matched each other. The debug page showed that all three key files were still the old versions while every JavaScript module loaded fine. Copying the files in manually fixed it.
**Tested:** The workshop style worked once the files were really replaced. I tested the portfolio style on every page in light and dark mode, with the keyboard and in the mobile layout as part of the live-site test list, and everything passed.
**What I learned:** Files that depend on each other must be updated together, how to check what the server is really sending, to verify that a paste really changed a file, and how much of an app's look can be changed with CSS variables alone.
**Next:** Phase 5 – Repair History.

## 2026-12-12 – Repair history
**Phase:** 5 – Repair History
**What I did:**
- Built the Repair History page: add, edit and delete repairs for an appliance, with a short problem description, a repair date, an optional cost and optional notes about what was done.
- Repairs are listed newest first, with the appliance name, the date and the cost, plus a summary of the number of repairs and the total cost.
- Showed a friendly prompt with a link when there are no appliances yet, and a confirmation dialog before deleting a repair.
- Wrote my first automated tests in a test page (`tests.html`): money parsing, repair validation and the task status logic from Phase 4.
- Updated the README: Phase 5 is marked as done and the repair criterion is ticked.
**Files changed:** js/utils.js, js/validation.js, js/store.js, js/views/repairs.js, css/styles.css, tests.html (new), README.md
**Decisions and why:**
- Costs are stored as whole cents (integers) because decimal numbers like 0.1 + 0.2 are not exact in a computer, so totals stay correct.
- An empty cost (null) means "not recorded" and 0 means "free", so the code checks the type of the value instead of treating 0 as missing.
- The cost box accepts both a dot and a comma as the decimal mark, because a comma is normal in Estonia.
- Money is formatted with the browser's own formatter, so it matches the visitor's language.
- The store checks that a repair's appliance exists, so the rule does not depend on the form.
- The functions are pure and take today's date as a parameter, so the tests give the same result on any day.
**Problems and fixes:** Testing on the live site found a few problems: the test page gave a 404, the debug page had been published by mistake, an Add button that wiped typed input, and a repair price that was hard to read. They are described and fixed in the next entry.
**Tested:** I ran the full manual test list on the live GitHub Pages site (deployment, navigation, empty states, appliances, maintenance, repairs, deleting an appliance with its tasks and repairs, Dev Diary, persistence, light and dark mode, keyboard use and mobile) and everything passed except the problems listed above. The automated tests in `tests.html` passed when I ran them locally.
**What I learned:** Storing money as integers, parsing user-typed numbers with a regular expression, the difference between null and 0, how a sort comparator works, and how to write simple automated tests with a pass/fail runner.
**Next:** Fix the problems found in testing.

## 2026-12-13 – Fixes after live-site testing
**Phase:** 5 – Repair History (follow-up fixes)
**What I did:**
- Added an extra safety check for deleting an appliance: I must type "Delete" followed by the appliance name before the delete button works.
- Hid the top "Add" button on the appliance, maintenance and repair pages while a form is open, so I can't click it by accident and lose what I typed. Open forms now have a purple outline and glow.
- Changed the repair cost to white text on a solid purple box, because the old text was hard to read.
- Added six tests for the delete confirmation check to `tests.html`, which now has 46 tests.
- Stopped tracking `debug.html` in Git and added it to `.gitignore`.
**Files changed:** js/utils.js, js/dialog.js, js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js, css/styles.css, tests.html, .gitignore, logs.md
**Decisions and why:**
- Deleting an appliance also removes its tasks and repairs, so it gets the extra typed check. Tasks and repairs keep the simple confirmation.
- The typed phrase ignores capital letters and spaces around it, because it is a safety check and not a typing test. The check is a small pure function, so it has automated tests.
- The confirm button is really disabled (not just styled), so it can't be used by keyboard or screen reader before the phrase matches.
- Hiding the Add button removes the mistake completely and is simpler than asking whether to discard what I typed. The Edit buttons on other cards still replace an open form, which I left as it is for now.
- `.gitignore` only affects files Git is not tracking yet, so `debug.html` had to be untracked with `git rm --cached`.
**Problems and fixes:**
- `tests.html` gave a 404 on the live site and `debug.html` was public because it had been committed by mistake. Fix: make sure `tests.html` is in the repository and untrack `debug.html`. After GitHub Pages updated, the live site showed the new version.
- GitHub Pages took a while to show the new version after my push, even though the same code already worked locally. It was fine after waiting. I learned to check whether the push happened, the Actions tab and the browser cache.
- Clicking the top "Add" button while a form was open wiped my input. Fixed by hiding the button while a form is open.
- The repair price had too little contrast. Fixed with white text on a purple box.
- I noticed the mouse cursor looked like a blank circle. The app only sets the normal hand cursor on buttons, so it is probably a system or browser setting. I still need to check this.
**Tested:** I tested all of the changes locally with Live Server and they worked: `tests.html` passes, the Add button hides and returns on all three pages, the typed delete check works, and the repair price is readable in both themes. After GitHub Pages updated, I checked the live site and it shows the new version.
**What I learned:** `.gitignore` does not remove files that are already tracked, everything committed to a GitHub Pages repository is public, why it is better to prevent a mistake than to warn about it, how a disabled button works, that safety checks are worth testing too, and that GitHub Pages can take several minutes to update while browsers cache files as well. The Actions tab shows whether a deployment is running or failed.
**Next:** Phase 6 – Dashboard.

## 2026-12-23 – Workflow rules in AGENTS.md
**Phase:** Documentation
**What I did:**
- Added `AGENTS.md` with the rules for working on this project: duplicate check, issues with acceptance criteria and Connextra titles, one branch per issue, and a single-commit merge after approval.
- Added a rule that AI agents must not add themselves as co-authors.
**Files changed:** AGENTS.md (new), logs.md
**Decisions and why:** The rules are kept in the repository, so they are versioned with the code and the same for every session.
**Problems and fixes:** None.
**Tested:** Not applicable (documentation only).
**What I learned:** How issues, branches and squash merges fit together.
**Next:** Phase 6 – Dashboard.

## 2026-12-23 – Fixed data loss with two open tabs
**Phase:** Bug fix
**What I did:**
- Fixed a bug where saving in one tab silently erased changes made in another tab.
- Editing or completing a record that was deleted in another tab now shows an error.
- Added four tests for these cases to `test.html`, which now has 50 tests.
**Files changed:** js/store.js, js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js, test.html, logs.md
**Decisions and why:**
- The app no longer keeps its own copy of the data. It reads LocalStorage before every read and change, which is simple and fast enough for this amount of data.
- A tab that is already open shows other tabs' changes the next time it redraws, so a half-filled form is never wiped.
- If the same record is edited in two tabs, the last save still wins.
- The tests use a pretend LocalStorage, so they never touch real saved data.
**Problems and fixes:** While testing, one tab was still running the old code because changing the `#` part of the address does not reload the page. A full reload fixed it.
**Tested:** All 50 tests pass. I also checked adding in two tabs and editing a deleted appliance in the browser.
**What I learned:** All tabs of a site share the same LocalStorage, so a cached copy can go out of date.
**Next:** Phase 6 – Dashboard.

## 2026-12-23 – Dashboard
**Phase:** 6 – Dashboard
**What I did:**
- Replaced the placeholder dashboard with real numbers: appliances, tasks due in the next 30 days and overdue tasks.
- Added a "Needs attention" list (overdue first, then upcoming) and a "Recent activity" list of the 5 latest repairs and completed tasks.
- Added five tests for the calculations to `test.html`, which now has 55 tests.
- Marked Phase 6 as done in the README.
**Files changed:** js/dashboard-stats.js (new), js/views/dashboard.js, css/styles.css, test.html, README.md, logs.md
**Decisions and why:**
- The calculations are pure functions in their own file, so they can be tested without the page.
- The dashboard reuses the task status logic from Phase 4, so it always agrees with the Maintenance page about what is overdue.
- "Upcoming" is limited to 30 days, so the list shows what needs attention soon and not everything.
**Problems and fixes:** None.
**Tested:** All 55 tests pass. I checked the dashboard with sample data in dark mode on a desktop-sized screen and in light mode on a mobile-sized screen.
**What I learned:** How to build an overview from data that other pages already save.
**Next:** Phase 7 – Data persistence.

## 2026-12-23 – Safe loading of saved data
**Phase:** 7 – Data Persistence
**What I did:**
- Every appliance, task and repair is now checked when it is loaded.
- Damaged data is backed up in the browser before it can be overwritten, and the app shows a warning.
- Added tests for the record checks, unreadable text and blocked storage. `test.html` now has 69 tests.
- Marked Phase 7 as done in the README.
**Files changed:** js/record-checks.js (new), js/storage.js, js/validation.js, js/main.js, index.html, test.html, README.md, logs.md
**Decisions and why:**
- A record missing something essential is left out instead of guessed. A damaged optional value is only cleared, so the rest of the record survives.
- Each different damaged copy gets its own backup, so a later problem does not replace an earlier one.
- If a backup cannot be made, saving is refused, so nothing is lost.
- Restoring a backup is still manual. Export and import stays a future improvement.
**Problems and fixes:** An older test used a task without a due date, which the new check correctly left out. I added the date to the test data.
**Tested:** All 69 tests pass. In the browser I checked the warning with damaged sample data, and that data stayed after a reload and after closing and reopening the tab. I have not yet checked it after restarting the whole browser.
**What I learned:** Saved data cannot be trusted just because the app wrote it, so it is worth checking when it is read.
**Next:** Phase 8 – Testing and refinement.

## 2026-12-23 – Renamed the test page
**Phase:** 8 – Testing and Refinement
**What I did:**
- Renamed `test.html` to `tests.html` and updated `AGENTS.md`.
**Files changed:** tests.html (renamed from test.html), AGENTS.md, logs.md
**Decisions and why:** My log already called the page `tests.html`, so the file now matches it and earlier entries stay as they were written.
**Problems and fixes:** None.
**Tested:** All 69 tests pass at the new address when run locally.
**What I learned:** A file name has to match exactly, or the address gives a 404.
**Next:** Ask before discarding typed input.

## 2026-12-23 – Asking before discarding typed input
**Phase:** 8 – Testing and Refinement
**What I did:**
- Clicking Edit on another record while a form has changes now asks before discarding them.
- Fixed a related problem: deleting a card or marking another task as done no longer wipes what is typed in the open form.
- Added three tests to `tests.html`, which now has 72 tests.
**Files changed:** js/form-helpers.js, js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js, tests.html, logs.md
**Decisions and why:**
- The form remembers the values it opened with, so an unchanged form is replaced without asking.
- The open form is built once and reused when the page redraws, so its contents survive.
- Leaving the page, and marking as done or deleting the record being edited, still close the form without asking.
**Problems and fixes:** None.
**Tested:** All 72 tests pass. I checked the question and both answers in the browser on all three pages.
**What I learned:** Reusing an element keeps what the user typed, while rebuilding it starts from the saved data.
**Next:** The full test and refinement pass.

## 2026-12-23 – Test and refinement pass
**Phase:** 8 – Testing and Refinement
**What I did:**
- Added tests for appliance validation, task validation and date input. `tests.html` now has 86 tests.
- Fixed a layout bug: a very long appliance name made the Dashboard, Maintenance and Repair History pages scroll sideways on a narrow screen.
- Marked Phase 8 as done in the README and ticked three completion criteria.
- Checked the pages in both themes on mobile-sized and desktop-sized screens, and the forms with the keyboard.
**Files changed:** tests.html, css/styles.css, README.md, logs.md
**Decisions and why:** Long words are allowed to break, so no name can widen the page.
**Problems and fixes:** The layout bug above, found by testing with a very long name without spaces.
**Tested:** All 86 tests pass. No page scrolled sideways after the fix, and adding, editing, completing and deleting worked with the keyboard. I then checked that data survives a full browser restart and that the mouse cursor looks normal; both passed. A real phone has not been tried.
**What I learned:** Test layouts with awkward data, not just tidy examples.
**Next:** Phase 9 – Finalization.

## 2026-12-23 – Code review
**Phase:** 9 – Finalization
**What I did:**
- Reviewed the scripts and moved the appliance label, which two pages duplicated, into `js/utils.js`.
- Fixed two bugs: a double space in an appliance name made the delete confirmation almost impossible to type, and a data warning could stay hidden until I changed pages.
- Corrected outdated comments and added three tests. `tests.html` now has 89 tests.
**Files changed:** js/utils.js, js/storage.js, js/main.js, js/views/maintenance.js, js/views/repairs.js, js/form-helpers.js, js/status.js, js/dialog.js, css/styles.css, tests.html, logs.md
**Decisions and why:** A minor problem with the appliance dropdown after changes in another tab got its own issue instead of being fixed here.
**Problems and fixes:** The two bugs above.
**Tested:** All 89 tests pass. I checked the label, the warning and the delete confirmation in the browser.
**What I learned:** A page shows a double space as one, so what the user sees can differ from what is saved.
**Next:** The documentation and screenshots.

## 2026-12-23 – Up-to-date appliance list in open forms
**Phase:** 9 – Finalization (bug fix)
**What I did:**
- An open task or repair form now updates its appliance list when the page redraws, keeping what I typed and chose.
- Added two tests. `tests.html` now has 91 tests.
**Files changed:** js/form-helpers.js, js/views/maintenance.js, js/views/repairs.js, tests.html, logs.md
**Decisions and why:** Only the dropdown is refilled, so the rest of the form is not rebuilt and nothing typed is lost. Saving checks against the current appliances.
**Problems and fixes:** The list went stale because the open form is now reused between redraws.
**Tested:** All 91 tests pass. I checked both forms in the browser by adding an appliance directly to storage, as another tab would.
**What I learned:** Keeping an element between redraws means its contents must be refreshed by hand.
**Next:** The documentation and screenshots.

## 2026-12-23 – Documentation
**Phase:** 9 – Finalization
**What I did:**
- Rewrote the README to describe the finished app, how to run it and its tests, and its limits.
- Added four screenshots with made-up data and a portfolio description.
- Marked Phase 9 as done and ticked the last completion criterion.
**Files changed:** README.md, docs/screenshots/ (new), logs.md
**Decisions and why:** The limits are written down, so nobody expects backups or synchronization that the app does not have.
**Problems and fixes:** None.
**Tested:** The app files on the live site matched `main` and all 91 tests passed there.
**What I learned:** Documentation should describe what the app does now, not what was planned.
**Next:** The planned project is complete. Future improvements are listed in the README.

## 2026-12-23 – Appliance history page
**Phase:** After the plan – Future improvements (#11)
**What I did:**
- Added a history page for each appliance, opened with a History button on its card.
- The page shows the appliance details, its tasks, its repairs and the total repair cost.
**Files changed:** js/history.js (new), js/views/appliance-history.js (new), js/main.js, js/views/appliances.js, css/styles.css, tests.html, README.md, logs.md
**Decisions and why:** The page is read-only, so adding and editing stay in one place. It is not in the menu because it always belongs to one appliance.
**Problems and fixes:** None.
**Tested:** All 94 tests passed. Checked the page on desktop and mobile-sized screens, in dark and light mode, and with an empty and a missing appliance.
**What I learned:** An ID in the address lets one page show any record.
**Next:** Export and import (#12).

## 2026-12-23 – Export and import
**Phase:** After the plan – Future improvements (#12)
**What I did:**
- Added a "Your data" card to the dashboard for exporting all data to a file and importing it again.
- Import asks for confirmation before replacing the saved data.
**Files changed:** js/backup.js (new), js/backup-section.js (new), js/store.js, js/views/dashboard.js, tests.html, README.md, logs.md
**Decisions and why:** A file with any damaged record is rejected as a whole, so an import never loses records quietly. Import replaces the data and does not merge it.
**Problems and fixes:** None.
**Tested:** All 98 tests passed. In the browser, exported, cancelled an import, rejected an unrelated file, imported a changed file and restored the export. Checked the card on a mobile-sized screen. The downloaded file itself was not opened from disk.
**What I learned:** A file from outside the app has to be checked as carefully as saved data.
**Next:** Recurring maintenance tasks (#13).

## 2026-12-23 – Repeating tasks
**Phase:** After the plan – Future improvements (#13)
**What I did:**
- Added an optional "Repeat every (months)" field to maintenance tasks.
- Completing a repeating task now creates the next one.
**Files changed:** js/status.js, js/store.js, js/validation.js, js/record-checks.js, js/views/maintenance.js, js/views/appliance-history.js, tests.html, README.md, logs.md
**Decisions and why:** The next due date is counted from the day the task was done, not from the old due date, so a late task is not followed by one that is already overdue. A day that does not exist in a month becomes its last day.
**Problems and fixes:** An older test failed because its sample task had no repeat field. I updated the sample.
**Tested:** All 102 tests passed. In the browser, completed, reopened and completed a repeating task again, which left two tasks. Checked the form on a mobile-sized screen.
**What I learned:** Adding months to a date needs a rule for short months and leap years.
**Next:** Search and filters (#14).

## 2026-12-23 – Search and filters
**Phase:** After the plan – Future improvements (#14)
**What I did:**
- Added a search box to My Appliances and Repair History.
- Added an appliance filter to Maintenance and Repair History.
**Files changed:** js/filters.js (new), js/form-helpers.js, js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js, css/styles.css, tests.html, README.md, logs.md
**Decisions and why:** The repair count and total cost follow the filter, so they describe what is on screen. Saving a record clears the search, so the new record is never hidden.
**Problems and fixes:** None.
**Tested:** All 104 tests passed. In the browser, searched and filtered all three pages, including searches with no results, and checked a mobile-sized screen.
**What I learned:** Redrawing only the results keeps the cursor in the search box while typing.
**Next:** Warranty reminders (#15).

## 2026-12-23 – Warranty reminders
**Phase:** After the plan – Future improvements (#15)
**What I did:**
- Added an optional warranty end date to appliances.
- The dashboard lists warranties ending in the next 30 days, and expired ones are marked on the appliance.
**Files changed:** js/status.js, js/dashboard-stats.js, js/validation.js, js/record-checks.js, js/views/appliances.js, js/views/appliance-history.js, js/views/dashboard.js, css/styles.css, tests.html, README.md, logs.md
**Decisions and why:** The warranty still counts on its last day. Whether it has expired is calculated from the date and not saved.
**Problems and fixes:** None.
**Tested:** All 107 tests passed. In the browser, checked an ending, an expired and a missing date, entered a wrong date, and checked a mobile-sized screen.
**What I learned:** A new field must stay optional so that older saved records keep working.
**Next:** Share the form handling between pages (#16).

## 2026-12-23 – Shared form handling
**Phase:** After the plan – Future improvements (#16)
**What I did:**
- Moved opening, keeping, closing and saving the forms into one file that all three pages use.
**Files changed:** js/form-controller.js (new), js/views/appliances.js, js/views/maintenance.js, js/views/repairs.js, logs.md
**Decisions and why:** Each page still builds its own form, because the fields differ. Only the behaviour that was the same is shared, so a fix now has to be made once.
**Problems and fixes:** None in the app.
**Tested:** All 107 tests passed. In the browser, on all three pages: switching records, keeping and discarding typed input, cancelling, adding, editing, deleting and saving a record that had been removed.
**What I learned:** Code that is nearly identical in several places can take the differences as settings.
**Next:** Run the tests automatically on every push (#17).

## 2026-12-23 – Automatic tests
**Phase:** After the plan – Future improvements (#17)
**What I did:**
- Added a GitHub Actions workflow that runs tests.html on every push.
**Files changed:** .github/workflows/tests.yml (new), .github/run-tests.mjs (new), README.md, logs.md
**Decisions and why:** The workflow opens the same test page in a headless browser, so there is only one set of tests and no packages to install.
**Problems and fixes:** The runner first printed the summary twice on a failure. I made its search for failed tests more exact.
**Tested:** On my computer the runner passed with 107 tests, and failed when I broke one rule and when the code did not load. It had not yet run on GitHub when this was written.
**What I learned:** A test run should fail when the tests cannot start, not only when one of them fails.
**Next:** Check the app on a real phone (#18).

## 2026-12-23 – Collapsible diary entries
**Phase:** After the plan – Improvements (#19)
**What I did:**
- Made each diary entry expandable and collapsible, with only the newest one open.
- Added a button that expands or collapses all entries.
**Files changed:** js/views/diary.js, css/styles.css, logs.md
**Decisions and why:** I used the browser's own details element, which already works with the keyboard.
**Problems and fixes:** None.
**Tested:** Expanded and collapsed all entries, opened one with the keyboard, and checked a mobile-sized screen and the light theme.
**What I learned:** A built-in HTML element can replace code I would otherwise write myself.
**Next:** Check the app on a real phone (#18).
