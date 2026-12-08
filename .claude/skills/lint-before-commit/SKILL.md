---
name: lint-before-commit
description: Use before every git commit in this repo (including when the user says "commit"). Runs lint:fix and prettier fix, re-checks, stages the fixes, and only then commits.
---

# Lint fix before commit

Never run `git commit` in ice-kit-ui until these steps pass. Run from the repo root.

1. `yarn lint:fix` (eslint --fix on `src/**`)
2. `yarn fm:fix` (prettier --write on `src/**`)
3. `yarn lint` must exit 0. If errors remain that auto-fix cannot resolve, fix them by hand, or stop and report them. Do not commit with lint errors, and do not use `--no-verify` or eslint-disable to get around them.
4. `git status`: if the fixers changed files, stage them (`git add` the specific paths) so they land in this commit.
5. Commit with a Conventional Commit message with scope, e.g. `fix(viewer): ...`.

Notes:
- Also run `yarn typecheck`, `yarn test` and `yarn scan`; all must pass (P3 removed the old known theme errors).
- Commit only when the user asked for it. Never push.
- Keep the Co-Authored-By trailer required by the session's attribution rules.
