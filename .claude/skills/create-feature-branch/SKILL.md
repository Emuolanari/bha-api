---
name: create-feature-branch
description: Move the current uncommitted changes onto a new feature branch, stage them, commit them with a good message, and push that branch to origin, so work never goes straight to main. Use when the user runs /create-feature-branch, optionally with a branch name.
disable-model-invocation: true
argument-hint: "[branch-name]"
allowed-tools: Bash(git rev-parse:*), Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), Bash(git ls-remote:*), Bash(git switch -c:*), Bash(git add -A), Bash(git commit:*), Bash(git push -u origin:*)
---

# create-feature-branch

Put the current changes on a **new branch**, commit them, and push that branch. Never commit or push to `main`.

Branch name given by the user (may be empty): `$ARGUMENTS`

## Rules

- **Never** commit to or push `main` or `master`, and never push any branch other than the one created here.
- **Never** use `--force`, `--force-with-lease`, `--amend`, `--no-verify` or `--allow-empty`.
- **Never** run `git reset`, `git stash`, `git checkout -- <file>`, `git restore`, `git rebase`, `git merge` or `git pull`. This skill only creates a branch, stages, commits and pushes.
- Don't open a pull request. Only print the link that `git push` gives.

## Steps

1. **Check the repo.** Run `git rev-parse --is-inside-work-tree`. If it isn't a git repo, say so and stop.

2. **Check there is something to commit.** Run `git status --short -uall`.
   - If it's empty, say **"There are no changes to put on a branch."** and stop.
   - Run `git branch --show-current`. If the current branch isn't `main` or `master`, tell the user which branch they're on. Ask whether to branch off it anyway, or stop so they can commit there with `/commit-message`. Wait for the answer.

3. **Read the changes.** Run `git diff` and `git diff --staged`, and read each untracked file. Work out **what** changed and **why**.
   - If anything looks like a secret (a `.env` file, passwords, API keys, tokens, private keys), stop and warn the user. Don't create the branch.
   - If the changes look like several unrelated pieces of work, say so and ask whether to put them all on one branch.

4. **Choose the branch name.**
   - If `$ARGUMENTS` is not empty, use it as the branch name.
   - Otherwise make one in the form `<type>/<short-kebab-description>`, using the same type as the commit (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`), e.g. `feat/swagger-docs`. Keep it under 50 characters, lowercase, with only `a-z`, `0-9`, `-` and one `/`.
   - Check that it is free: `git branch --list <name>` must print nothing, and `git ls-remote --heads origin <name>` must print nothing. If either prints something, pick a different name (or, if the user gave the name, tell them and stop).
   - The name must not be `main` or `master`.

5. **Create the branch.** Run `git switch -c <name>`. Uncommitted changes come along to the new branch automatically.

6. **Stage everything.** Run `git add -A`, then `git status --short` and check that the staged files are the ones you read in step 3. `.gitignore` keeps ignored files such as `.env` out.

7. **Write the commit message**, using the same rules as the `commit-message` skill:
   - **Subject line:** imperative mood ("Add", "Fix", not "Added"), at most 72 characters, no trailing period, and a Conventional Commits prefix with an optional scope, e.g. `feat(docs): ...`.
   - **Body** (when the change isn't trivial): a blank line, then a short explanation of why the change was made and anything notable. Wrap lines at 72 characters. Use `-` bullets for multiple points. Don't list every file.
   - End with a blank line and this trailer: `Co-Authored-By: Claude <noreply@anthropic.com>`

8. **Commit** with a heredoc so the formatting is kept:
   ```sh
   git commit -F - <<'MSG'
   feat(docs): add Swagger UI for the API

   Explain why here.

   Co-Authored-By: Claude <noreply@anthropic.com>
   MSG
   ```
   If the commit fails (for example, a pre-commit hook rejects it), show the error and stop. The branch and staged files stay as they are, so the user can fix the problem and run `/commit-message`.

9. **Push** with `git push -u origin <name>`. `-u` makes the local branch track the remote one, so a later plain `git push` goes to the same branch. If the push fails, show the error and stop. Don't retry with force.

10. **Report back:**
    - the branch name and that it is pushed to `origin` and tracking it
    - the commit hash and full message (`git log -1 --format='%h%n%n%B'`)
    - the pull request link from the push output, if GitHub printed one
    - that the user is now **on the new branch**, not `main`. To start the next piece of work, they should switch back with `git switch main` and update it with `git pull`.
