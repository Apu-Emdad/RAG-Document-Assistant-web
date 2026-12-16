# Contributing

Thank you for wanting to help! This is an open source project under the [MIT license](LICENSE), and contributions of any size are welcome: bug reports, ideas, documentation fixes, and code.

By taking part, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug:** open an issue with the **Bug report** template.
- **Suggest an idea:** open an issue with the **Feature request** template.
- **Fix something:** pick an open issue, or open a new one first for a bigger change, so we can agree on the idea before you write code.

## Set it up

This app needs the API to run. Set up [RAG-Document-Assistant-api](https://github.com/Apu-Emdad/RAG-Document-Assistant-api) first, then follow the steps in the [README](README.md). The web app must run on port 5001, because the API only accepts requests from that address.

## Make a change

1. Fork the repository and clone your fork.
2. Create a branch from `main`: `git checkout -b feat/short-description` (use `fix/`, `docs/`, `chore/`, or `refactor/` when it fits).
3. Make your change. Keep it small and focused on one thing.
4. Check it:

   ```bash
   yarn lint
   yarn typecheck
   yarn build
   ```

   These are the same checks that run in CI. A pull request cannot be merged while they fail.

5. Commit with a [conventional commit](https://www.conventionalcommits.org/) message, for example `feat: show the chunk count` or `fix: keep the answer after a refresh`.
6. Push your branch and open a pull request against `main`. Fill in the template, and link the issue (`Closes #123`).

## Code style

- React with TypeScript and Mantine components.
- Run `yarn format` before you commit. oxlint checks the rest.
- This repository has no test files and no test libraries. Please do not add them. Check your change by running the app and with the three commands above.

## Questions

Open an issue and ask. There are no silly questions.
