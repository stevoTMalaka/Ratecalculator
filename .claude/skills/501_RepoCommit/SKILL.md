---
description: Use when Stefan wants the finished work committed and pushed
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*)
disable-model-invocation: true
argument-hint: "[issue number and/or guidance, both optional]"
---

# Commit and push

Typing this command is Stefan's explicit command to commit. The files and message still need approval in step 2.

## 1. Inspect

Run `git status`, `git diff HEAD` and `git log -5 --oneline`, and read untracked files that may belong in the commit. Other sessions may have changed files too, so judge by the diff, not by memory.

If there is nothing to commit, say so and stop.

## 2. Propose files and message

Show Stefan:

1. **Included:** the files that belong to this work
2. **Left out:** every other changed or untracked file, with the reason. The GitHub repo is public: leave out secrets, personal data and internal material, and say so
3. **The message**, in this form:

```
Issue #N — <short imperative description, up to 72 characters in total>

<1 to 4 sentences: why the change was made>

- <one bullet per logical change>
- <test command and result, if tests were run>

Refs #N
```

- Several issues: `Issues #N + #M — ...`. No issue: a plain description, no `Refs` line, and remind Stefan that work should be tied to an issue
- State test results only from a run made after the last code change
- Pushing `closes #N` to `main` closes the issue. Use it in place of `Refs #N` only if Stefan has confirmed that the issue is tested

Ask for one approval covering files, message and push. If Stefan wants changes, revise and ask again.

## 3. Commit

Stage the approved files by name, not with `git add .`. Check `git diff --cached --stat` against the approved list. Commit with `git commit -F - <<'EOF'` so the layout survives.

If a pre-commit hook fails, fix the cause, report it and wait for Stefan before retrying. Never bypass hooks.

## 4. Push

`git push`. If it is rejected, report the reason and wait. Never force-push.

## 5. Report

Commit hash, files, push result, `git status -sb`, and what was left uncommitted.
