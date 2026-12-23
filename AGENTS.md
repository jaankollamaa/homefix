# AGENTS.md

Instructions for AI agents (and people) working on HomeFix. Write everything in English: issues, branch names, commit messages, code comments and documentation.

## Authorship

AI agents must never add themselves as a co-author or contributor. No `Co-Authored-By` trailers in commit messages, and no "Generated with" lines in commits, pull requests or issues.

## Workflow

Every change follows these steps. This includes features, bug fixes and documentation.

### 1. Check for duplicates

Before creating an issue, search both open and closed issues:

```
gh issue list --state all --search "<keywords>"
```

If a matching issue exists, use it (or add a comment to it) instead of creating a new one.

### 2. Create an issue with acceptance criteria

- **Title** in Connextra form: `As a <role>, I want <goal>, so that <benefit>`
- **Bug reports and error messages** use the same Connextra title form. The description also contains the steps to reproduce, the expected result, the actual result and the exact error text, if there is one.
- **Acceptance criteria** as a checklist of testable statements.

Example:

```
Title: As a homeowner, I want to filter repairs by appliance, so that I can see one appliance's history

Acceptance criteria:
- [ ] The Repair History page has an appliance filter
- [ ] Choosing an appliance shows only its repairs and their total cost
- [ ] Choosing "All appliances" shows every repair again
```

### 3. Work on a separate branch

Create one branch per issue from an up-to-date `main`, named `<issue-number>-<short-description>`, for example `12-repair-filter`. Do not commit directly to `main`.

### 4. Ask for approval

Check the work against every acceptance criterion, report the results, then wait for the user's approval. Do not merge, push to `main`, close the issue or delete the branch before that.

### 5. After approval

1. Merge the branch into `main` as **one commit** (squash merge) that references the issue.
2. Push `main`.
3. Close the issue.
4. Delete the work branch, both locally and on the remote if it was pushed.

```
git switch main
git pull
git merge --squash <branch>
git commit -m "<summary> (#<issue-number>)"
git push
gh issue close <issue-number>
git branch -D <branch>
git push origin --delete <branch>   # only if the branch was pushed
```

`git branch -D` is needed because Git does not see a squash-merged branch as merged. Run it only after the push has succeeded.

## Project notes

- Plain HTML, CSS and JavaScript (ES modules), with no framework, build step or dependencies.
- Data is stored in the browser's LocalStorage.
- Insert user-typed text with `textContent`, never `innerHTML`.
- Automated tests are in `tests.html`. Open it through a local server (for example Live Server).
- `logs.md` is the development log and is shown on the app's Dev Diary page. Add an entry at the bottom for each work session, written in the first person, and include it in the issue's commit.
- The site is published with GitHub Pages, so everything committed to `main` is public.
