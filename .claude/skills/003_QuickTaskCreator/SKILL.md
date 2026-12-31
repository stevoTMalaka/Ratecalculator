---
description: Use when a bug or issue with a different root cause than the current task is discovered during other work and needs its own GitHub issue
allowed-tools: Bash(gh issue:*), Bash(gh label:*)
---

# Quick Task Creator

Files a separate issue for a problem with a **different root cause** than the current task. Feedback on the current task with the same root cause stays on its own issue.

## 1. Draft from the conversation

Draft a title and a description: root cause, observed behaviour, expected behaviour.

**State whether the list of occurrences is complete.** Do one of these:

- **Sweep:** if the defect can be searched for cheaply, search the affected files now, open the matches to confirm them, and list all of them with line numbers.
- **Declare the gap:** otherwise write in the body: *"Found while working on X. Not swept: the list below may be incomplete. Planning must sweep before scoping."*

Verify that every cited path exists. Mark counts taken over from elsewhere as unverified unless you checked them.

## 2. Ask Stefan

Show the draft, then use a single AskUserQuestion call with 3 questions:

1. **Title:** "Agree" or "Modify"
2. **Description:** "Use analysis" or "Modify"
3. **Parent epic:** "No parent epic" or "Specify epic" (number via Other)

## 3. Create the issue

Write the body to a temporary file outside the repo (scratchpad directory):

```markdown
## Description
[Description from step 2]

**Parent Epic:** #<EpicNo>   <- omit the line if there is none

## Acceptance Criteria
- [ ] To be defined during planning

## Technical Requirements
- To be defined during planning

## Dependencies
- Depends on: none
- Blocks: none

_Created via /003_QuickTaskCreator during work on another task._
```

```bash
gh issue create --title "<title>" --label "type:task" --label "status:ready-for-planning" --body-file <file>
```

If a label is missing in the repo, create it with `gh label create`.

With a parent epic, add `- #<new issue>: <title>` to the "Child Tasks" section of the epic body (`gh issue view`, then `gh issue edit --body-file`).

## 4. Report and return

Give Stefan the issue number, URL and title, then **return to the previous work**.
