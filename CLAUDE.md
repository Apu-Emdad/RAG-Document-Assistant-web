# RAG-Document-Assistant-web

React + Mantine app with an Ask page, a Search page and a Documents page. It uses `POST /ask`, `POST /search` and the `/documents` routes (`POST`, `GET`, `DELETE`, and `GET /documents/events` for live status) of `RAG-Document-Assistant-api`.

Tasks are GitHub Issues on one Project board: https://github.com/users/Apu-Emdad/projects/4

## Testing

- No tests in this repo: no unit tests and no end-to-end tests.
- Don't add test files, test libraries (Vitest, Testing Library, MSW, Playwright, Cypress) or a `test` script.
- Check changes with `yarn lint`, `yarn typecheck` and `yarn build`.

## Git rules

### Accounts

This PC has two GitHub accounts:

- Work: `ApuEmdad` (the default SSH key for `github.com`)
- Personal: `Apu-Emdad`, `emdadulhaqueofficial4@gmail.com` (these repos)

Never change global git config and never run `gh auth setup-git`.

### Remotes

Personal repos use the SSH host alias `Apu-Emdad`, never `github.com`:

```bash
git clone git@Apu-Emdad:Apu-Emdad/<repo>.git
```

After cloning, set the identity for that repo only:

```bash
git -C <repo> config user.name "Apu-Emdad" && git -C <repo> config user.email emdadulhaqueofficial4@gmail.com
```

### Commits

Always commit with this exact form:

```bash
GIT_COMMITTER_NAME="Apu-Emdad" GIT_COMMITTER_EMAIL="emdadulhaqueofficial4@gmail.com" git commit --author="Apu-Emdad <emdadulhaqueofficial4@gmail.com>" -m "<message>"
```

- The word "Claude" must not appear anywhere in a commit: no `Co-Authored-By` trailer, no mention in the message.
- Conventional commit messages: `feat:`, `fix:`, `docs:`, `chore:`, `test:`, `ci:`, `refactor:`.
- Reference the issue: `feat: add search endpoint (closes #5)`.

### Workflow

- One issue = one branch = one PR.
- Branch names: `<type>/<issue>-<short-slug>`, e.g. `chore/2-docker`, `feat/5-search`.
- When I say "start #N", go ahead without asking: checkout `main`, `git pull --prune`, delete the merged local branch, and create the new issue branch.
- You can add, commit, push and open PRs without asking. Merge, rebase, reset and any other state-changing git command still need my approval first.
- The PR body says `Closes #<issue>` so merging closes the issue.
- The word "Claude" must not appear in branch names, PR titles or descriptions either: no "Generated with Claude Code" line.
