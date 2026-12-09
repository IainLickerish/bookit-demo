# Task A-TR-1-1: implement for TR-1

**For:** factory:starterpack (factory) · **Status:** offered · **Reviewer:** not set · **Escalate to:** Iain (founder)

## The request
> The front desk tried to download this week's bookings for the accountant and got an error page. It works on weeks without Zoë Brontë.

**Success looks like:** In a week with a booking for Zoë Brontë, staff download the bookings and the download works.

## Scope sr-1:78ae0132af89 (ex-1)
- E1: In a week with a booking for Zoë Brontë, staff download the bookings and the download works.
- E2: Names are spelled exactly as on screen (Zoë Brontë stays Zoë Brontë when opened in a spreadsheet).
- Keep: Names that start with =, +, - or @ are still made safe for spreadsheets.; The download's columns stay the same.
- Not included: nothing beyond the examples



Limits: paths src/**, tests/**, docs/**, drizzle/**, tenants/**, scripts/**; time box none h
