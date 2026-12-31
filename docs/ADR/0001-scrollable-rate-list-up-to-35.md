# ADR 0001: Scrollable rate list up to 35

- **Status**: Accepted
- **Date**: 2026-12-31
- **Decided by**: Stefan

## Context

The slides show the rate list with 05 to 25 only. The Excel formulas can produce a correct answer of 30 or 35, which the user could then not click. The Excel lookup table (`AE35:AE47`) goes up to 55, but the generated figures never require more than 35.

## Decision

The rate list is scrollable. Above 25 come 30 and then 35, with nothing in between. The full list is:

05, 08, 10, 12, 15, 20, 25, 30, 35

## Consequences

- Every correct answer can be selected.
- 40, 45, 50 and 55 from the Excel table are not offered.
- 30 and 35 are rarely correct (together under 2% of rounds in a simulation).
- If the randomisation ranges change, check again that no answer exceeds 35.
