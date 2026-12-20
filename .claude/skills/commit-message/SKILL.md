---
name: commit-message
description: Write a good commit message for the currently staged changes and commit them. Never stages or pushes. Use when the user runs /commit-message or asks to commit their staged changes.
disable-model-invocation: true
allowed-tools: Bash(git rev-parse:*), Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(git commit:*)
---

# commit-message

Write a commit message for the **staged** changes and create the commit.

## Rules

- **Never** run `git add`, `git push`, `git reset`, `git stash`, `git checkout`, `git restore`, or anything else that changes what is staged or touches a remote. The user stages and pushes.
- Commit only what is already staged. Don't use `git commit -a` or pass file paths to `git commit`.
- Never use `--amend`, `--no-verify` or `--allow-empty`.

## Steps

1. Check this is a git repo with `git rev-parse --is-inside-work-tree`. If it isn't, tell the user and stop.
2. Run `git diff --staged --stat` and `git diff --staged`.
   - If the output is empty, tell the user **"There are no staged changes to commit."** Mention that they can stage files with `git add <file>`, then stop. Don't commit.
3. Run `git log --oneline -10`, if there are any commits, to match the existing message style.
4. Read the staged diff and work out **what** changed and **why**. If the diff includes something that looks like a secret (e.g. a `.env` file, passwords or API keys), stop and warn the user instead of committing.
5. Write the message:
   - **Subject line**: imperative mood ("Add", "Fix", "Refactor", not "Added"/"Adds"), at most 72 characters, no trailing period. Use a Conventional Commits prefix: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`, `build:` or `ci:`, with an optional scope, e.g. `feat(auth): ...`.
   - **Body** (when the change isn't trivial): a blank line, then a short explanation of why the change was made and anything notable. Wrap lines at 72 characters. Use `-` bullets for multiple points. Don't list every file; the diff shows that.
   - End with a blank line and this trailer:
     `Co-Authored-By: Claude <noreply@anthropic.com>`
6. Commit with a heredoc so the formatting is kept:
   ```sh
   git commit -F - <<'MSG'
   feat(auth): add basic auth for organisations

   Explain why here.

   Co-Authored-By: Claude <noreply@anthropic.com>
   MSG
   ```
7. If the commit fails (for example, a pre-commit hook rejects it), show the error and stop. Don't retry with `--no-verify`.
8. Report back: the commit hash and the full message (`git log -1 --format='%h%n%n%B'`). Remind the user that nothing was pushed and they can push with `git push` when ready.
