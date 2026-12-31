---
description: Use when new work has to be turned into one or more GitHub task issues, or when a bug or issue with a different root cause than the current task is discovered during other work
allowed-tools: Bash(gh issue:*), Bash(gh label:*)
argument-hint: "[what the tasks are about, optional]"
---

# Task Creator

Creates task issues that are ready for `/101_ImplementationPlanner`. No implementation plans are written here.

- **A problem found while working on something else** → Path A
- **New work, such as a feature or a part of the project description** → Path B

If neither the conversation nor `$ARGUMENTS` shows which one applies, ask Stefan.

## Path A: Problem found during other work

Only for a **different root cause** than the current task. Feedback with the same root cause stays on its own issue.

### A1. Draft from the conversation

Draft a title and a description: root cause, observed behaviour, expected behaviour.

**State whether the list of occurrences is complete.** Do one of these:

- **Sweep:** if the defect can be searched for cheaply, search the affected files now, open the matches to confirm them, and list all of them with line numbers.
- **Declare the gap:** otherwise write in the body: *"Found while working on X. Not swept: the list below may be incomplete. Planning must sweep before scoping."*

Verify that every cited path exists. Mark counts taken over from elsewhere as unverified unless you checked them.

Acceptance criteria and technical requirements may say "To be defined during planning".

### A2. Ask Stefan

Show the draft, then use a single AskUserQuestion call with 2 questions:

1. **Title:** "Agree" or "Modify"
2. **Description:** "Use analysis" or "Modify"

Create the issue as described below, then **return to the previous work**.

## Path B: New work

### B1. Read the context

- The files in `docs/ProjectDescription/` relevant to the work, and all of `docs/ADR/`. Where they differ, the ADR applies
- Existing code the work touches, and what can be reused
- `gh issue list --state all`, so nothing is created twice

Tell Stefan about contradictions and gaps, and ask. Do not fill them with assumptions.

### B2. Agree on the tasks

Show the proposed tasks in dependency order:

| Order | Title | Description | Acceptance criteria | Depends on |
|---|---|---|---|---|

- Each task is small enough to be planned, tested and committed on its own
- Acceptance criteria are testable
- If there is more than one sensible way to split the work, name the alternative and recommend one
- Maximum 10 tasks; ask before exceeding it

Get approval for the table. If Stefan wants changes, revise and ask again.

## Create the issues

Write each body to a temporary file outside the repo (scratchpad directory):

```markdown
## Description

[What has to be done, or the analysis from A1]

## Acceptance Criteria

- [ ] [Testable]

## Technical Requirements

- [Constraints, with the source: file and cell, slide or ADR]

## Dependencies

- Depends on: [#number or none]
- Blocks: [#number or none]
```

```bash
gh issue create --title "<title>" --label "type:task" --label "status:ready-for-planning" --body-file <file>
```

Create the issues in dependency order, so that "Depends on" can use real numbers. Fill in "Blocks" afterwards with `gh issue edit <N> --body-file <file>`. If a label is missing in the repo, create it with `gh label create`.

## Report

List the issue numbers, titles and URLs in working order, and tell Stefan they are ready for `/101_ImplementationPlanner`.
