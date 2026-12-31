---
description: Use when Stefan wants implementation plans for one or more task issues before coding starts
allowed-tools: Bash(gh issue:*), Bash(gh label:*), mcp__microsoft-learn__microsoft_docs_search, mcp__microsoft-learn__microsoft_docs_fetch, mcp__microsoft-learn__microsoft_code_sample_search
disable-model-invocation: true
argument-hint: <issue numbers, e.g. 12 13>
---

# Create implementation plans for tasks

Result: each task issue contains a section `## Implementation Plan - [Task Title]` that `/102_CodeImplementer` can follow.

If `superpowers:writing-plans` auto-invokes, decline it. The plan format below applies.

## 1. Load the tasks

Issue numbers come from `$ARGUMENTS`. If empty, ask for them and stop.

For each task: `gh issue view <N> --json number,title,state,labels,body,comments`

- If the label `status:ready-for-planning` is missing, tell Stefan and wait
- Read the plans of tasks this one depends on

## 2. Research

- The relevant files in `docs/ProjectDescription/`. For randomisation and calculation, read the formulas in `Calculator_CellsWithFormulasHighlighted.xlsx` itself
- `docs/ADR/`. Where it differs from the project description, the ADR applies
- Existing code the task touches, and functions to reuse
- Documentation lookups as described in CLAUDE.md "MCP Tool Usage"
- The Microsoft Learn MCP (`microsoft_docs_search`, then `microsoft_docs_fetch` for the full page) when the task is complex (e.g. ports Excel formulas, or spans several functions or screens) or when you are not sure how to implement a feature

**Never guess.** Every technical claim in a plan comes from a source you opened: project file, existing code or documentation. Name the documentation source (URL) in the plan step that relies on it. If no source settles a point, present it to Stefan as an open question.

Ask Stefan about contradictions and gaps. If the task description itself needs changing, propose the change and get permission first.

## 3. Write the plan

Plan tasks in dependency order. Each plan has these parts, in this order:

1. **File Structure:** exact paths, each marked Create, Modify (with the function or region) or Test. Confirm that existing paths exist
2. **Approach:** the steps, with code snippets for the parts that are not obvious. Logic functions stay free of DOM access
3. **Test command:** the exact command. If the repo has no test setup yet, choosing one is part of the plan and needs Stefan's approval. Check which tools are installed first
4. **Test table:** one row per behaviour, with concrete expected values

   | Test name | Arrange | Expected |
   |---|---|---|
   | rounds level change up | FL168 to FL130, 06:42 | `08` |

   For calculations, include the rounding boundaries and state the source of each expected value: Excel cell or ADR
5. **Browser check:** what to click and what must be visible, if the task changes the display

**The plan is ready when** every value, name and path in it is concrete, every type of error or edge case is named, and each task can be read without the others. "TBD", "add appropriate validation" or "similar to Task N" mean it is not ready.

## 4. Self-review

- Every acceptance criterion is covered by a plan step and by a test or browser check
- Function names, signatures and paths match across all plans
- Nothing breaks when the file is opened offline via `file://`
- Nothing is planned that was not requested

Fix what you find before presenting.

## 5. Approval

Present to Stefan:

1. Findings and open questions
2. One prose summary of up to 200 words covering all tasks, describing what the user will see and be able to do. No code, no file names. It is not published
3. The full plans

Ask for one approval covering all plans and their publication.

## 6. Publish

For each task, write the current issue body plus the plan section to a temporary file outside the repo (scratchpad directory). Keep the existing body unchanged; replace an older plan section if there is one.

```bash
gh issue edit <N> --body-file <file> --remove-label "status:ready-for-planning" --add-label "status:ready-for-implementation"
```

If a label is missing in the repo, create it with `gh label create`. Tell Stefan the tasks are ready for `/102_CodeImplementer`.
