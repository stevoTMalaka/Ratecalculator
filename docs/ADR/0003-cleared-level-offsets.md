# ADR 0003: Offsets for the cleared level (no +35, no 0)

- **Status**: Accepted
- **Date**: 2026-12-31
- **Decided by**: Stefan

## Context

The cleared flight level (`I44`) is the actual level plus a random offset from `A19:A25`, rounded to the nearest 10. The range contains -25, -30, -30, 25, an empty cell (`A23`), 30 and 35. The formula only picks from the first six cells. This has two effects:

- +35 is never used. It was unclear whether this was a mistake.
- The empty cell is picked in about 1 in 6 rounds, and Excel treats it as 0. The cleared level is then just the actual level rounded to the nearest 10. If both are equal, no climb/descend arrow is shown.

## Decision

- +35 must not occur. The Excel behaviour is correct here.
- The offset 0 is removed. The app deliberately deviates from Excel here.

The app picks with equal chance from these five entries: -25, -30, -30, 25, 30.

## Consequences

- The cleared level always differs from the actual level, so every round has a clear climb or descent and always shows an arrow.
- -30 is in the list twice, as in Excel, and is therefore twice as likely as any other offset. Descents are more common than climbs (3 in 5 rounds).
- In a simulation of 1,000,000 rounds with these offsets and the times from [ADR 0002](0002-reduce-frequency-of-0642.md), no answer exceeded 35 (see [ADR 0001](0001-scrollable-rate-list-up-to-35.md)).
