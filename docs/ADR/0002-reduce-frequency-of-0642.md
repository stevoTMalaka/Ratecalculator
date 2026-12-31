# ADR 0002: Show 06:42 less often as time to XPT

- **Status**: Accepted
- **Date**: 2026-12-31
- **Decided by**: Stefan

## Context

Excel (`M3`, `H27`) calculates a random time to XPT and raises anything below 6.7 minutes to exactly 6.7, which is 06:42. In a simulation of the formulas this affected about 76% of rounds. Users would mostly practise dividing by 5 minutes.

The distance to the XPT is calculated from the time, not the other way round (`H26`): distance = time x 7.3 NM per minute, a fixed ground speed of 438 kt. 06:42 therefore always shows 49 NM.

The rule in `InterfaceAndTriggers.pptx` that a time must not repeat in the next round only prevents direct repeats.

## Decision

06:42 must come up clearly less often than in Excel.

If the calculated time is below 6.7 minutes, draw a random whole-second time from 06:42 to 11:00 instead of using 06:42. Times above 11 minutes are still capped at 11:00, as in Excel.

The distance is still calculated from the resulting time (time x 7.3), so both always match. Example: 08:15 shows 60 NM.

## Alternative Considered

Pick a random distance from 49 to 80 NM and calculate the time from it. Rejected: it allows only 32 different times in these rounds and is further from the Excel logic.

## Consequences

- In a simulation of 1,000,000 rounds, 06:42 dropped from about 76% to about 0.4%, and no answer exceeded 35 (see [ADR 0001](0001-scrollable-rate-list-up-to-35.md)).
- The minutes used for the calculation vary much more between 5 and 10.
- The app deliberately deviates from Excel here. Tests must not expect Excel's distribution of times; the calculation of the answer is unchanged.
- The rule against repeating the previous time still applies.
