---
description: Use when Stefan wants to create an epic, enhance an existing one, or break an epic down into tasks
allowed-tools: Bash(gh issue:*), Bash(gh label:*)
disable-model-invocation: true
argument-hint: "[epic issue number; leave empty to create a new epic]"
---

# Create or enhance an epic and its tasks

Result: one epic issue with a clear scope, plus task issues ready for `/101_ImplementationPlanner`. No implementation plans are written here. If `superpowers:writing-plans` auto-invokes, decline it.

Every "approval" below is a gate: if Stefan does not approve, take the input, revise and ask again.

Write issue bodies to temporary files outside the repo (scratchpad directory) and pass them with `--body-file`. If a label is missing in the repo, create it with `gh label create`.

## 1. Get the epic

- **`$ARGUMENTS` has an issue number:** `gh issue view <N> --json number,title,state,labels,body,comments`. If the label `type:epic` is missing, ask before adding it.
- **`$ARGUMENTS` is empty:** check `gh issue list --label type:epic --state all`, then ask Stefan what the new epic is about.

## 2. Read the context

- The files in `docs/ProjectDescription/` relevant to the epic, and all of `docs/ADR/`. Where they differ, the ADR applies
- Existing code the epic touches, and what can be reused
- Existing task issues, so nothing is planned twice

Tell Stefan briefly what already exists, which constraints apply, and any contradiction or gap in the specification. Ask about gaps; do not fill them with assumptions.

## 3. Agree on the epic

Draft or improve the body, then get approval:

```markdown
## Description
[What the epic covers and what it does not]

## User Story
As a [role], I want [goal] so that [benefit].

## Success Criteria
- [ ] [Clear and measurable]

## Child Tasks
[Filled in step 5]
```

## 4. Agree on the task list

Propose 2 to 3 ways to split the epic, each with its trade-offs, and recommend one. After Stefan picks, show the table:

| Order | Task Title | Description | Extends/New | Affected files | Depends on |
|---|---|---|---|---|---|

- Maximum 10 tasks; ask before exceeding it
- Tasks must be small enough to test individually and ordered by dependency
- Include existing child tasks and flag titles that need renaming

**Task titles:** `[#<EpicNo> T<n>] <Task description>`, for example `[#12 T3] Rate list with scrolling`. No zero-padding, nothing before the bracket. `<n>` is the row's order. For a new epic, use `#?` in the table until the number exists.

Get approval for the table. This approval covers the GitHub changes in step 5.

## 5. Write to GitHub

1. New epic: `gh issue create --title "<title>" --label "type:epic" --label "status:ready-for-planning" --body-file <file>`. Note the number
2. Each new task: `gh issue create --title "<title>" --label "type:task" --label "status:ready-for-planning" --body-file <file>`, with this body:

   ```markdown
   ## Description
   [What has to be done]

   **Parent Epic:** #<EpicNo>

   ## Acceptance Criteria
   - [ ] [Testable]

   ## Technical Requirements
   - [Constraints, with the source: file and cell, slide or ADR]

   ## Dependencies
   - Depends on: #<TaskNo> or none
   - Blocks: #<TaskNo> or none
   ```

3. Rename existing tasks where approved: `gh issue edit <N> --title "<title>"`
4. Update the epic with `gh issue edit <EpicNo> --body-file <file>`: child tasks in `T<n>` order as `- #<TaskNo>: <title>`

## Done

List the epic and tasks with numbers and titles, and tell Stefan they are ready for `/101_ImplementationPlanner`.
