---
description: Use when Stefan wants one or more planned task issues implemented
allowed-tools: Bash(gh issue:*), Bash(gh label:*)
disable-model-invocation: true
argument-hint: <issue numbers, e.g. 12 13>
---

# Implement planned tasks

## 1. Load the tasks

Issue numbers come from `$ARGUMENTS`. If empty, show the usage `/102_CodeImplementer 12 13` and stop. Treat any other text in the arguments as additional guidance.

For each task: `gh issue view <N> --json number,title,state,labels,body,comments`

- If the label `status:ready-for-implementation` is missing, tell Stefan and wait
- If neither body nor comments contain an "Implementation Plan" section, tell Stefan and wait
- Read the ADRs and project description files the plan refers to

With several tasks, state the order with a short reason and proceed. Wait only if dependencies are unclear.

## 2. Review the plan before coding

The plan may be outdated. Check that:

- Paths and functions it refers to exist and have the expected signatures
- It is concrete enough to execute and consistent across tasks
- Expected test values agree with the Excel formulas and the ADRs

If something is wrong or missing, raise it with Stefan **before** writing code. Do not improvise around it.

## 3. Implement (per task)

Use `superpowers:test-driven-development`: write the tests from the plan's test table, watch them fail, write the minimal code, refactor. Follow "Code Changes" and "Architecture" in CLAUDE.md.

## 4. Verification gate (per task)

Every statement needs evidence from a run made after the last code change.

1. **Tests:** run the full test command. All pass, with no unexpected output
2. **Browser:** if the display or game flow changed, do the plan's browser check in a real browser via playwright, with no console errors (a 404 for `favicon.ico` comes from the local server and does not count). Playwright blocks `file://`, so serve the folder locally:
   - Run in the background: `python3 -m http.server 8765 --bind 127.0.0.1 --directory <folder of the HTML file>`. If the port is taken, use another one
   - Wait until it answers: `curl -s -o /dev/null --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:8765/`
   - Open `http://127.0.0.1:8765/<file>.html`. Afterwards close the browser and stop the server you started
   - If playwright is unavailable, say so and list what Stefan has to check by hand
3. **Standalone:** the HTML file loads nothing else. Search it for external URLs, `fetch` and references to other files, and check in playwright's network requests, static resources included, that only the HTML file was requested (a browser request for `favicon.ico` does not count). Opening it with a double-click stays a check for Stefan
4. **Diff:** review `git diff` and `git status` for correctness, unrelated changes and unrequested functionality
5. **Acceptance criteria:** go through each one in the issue

If anything fails, fix it and run the gate again. Record the result:

```markdown
### Verification
- Tests: `<exact command>`: N passed, M failed, exit code X
- Browser: <what was checked and the result> | not checked (<reason>)
- Standalone: <how it was checked and the result>
- Acceptance criteria:
  - <criterion>: met / partially met / to be checked by Stefan
```

## 5. Hand over (per task)

1. Write a comment to a temporary file outside the repo (scratchpad directory): summary of changes, files changed, the verification block, and what Stefan should test, including opening the HTML file with a double-click. Post it with `gh issue comment <N> --body-file <file>`
2. `gh issue edit <N> --remove-label "status:ready-for-implementation" --add-label "status:ready-for-test"`. If a label is missing in the repo, create it with `gh label create`
3. Tell Stefan: "Implementation complete for issue #<N>"
4. **WAIT for Stefan's explicit command to commit** (a message or `/501_RepoCommit`). With several tasks, ask whether to commit before starting the next one, so that each commit belongs to one issue
