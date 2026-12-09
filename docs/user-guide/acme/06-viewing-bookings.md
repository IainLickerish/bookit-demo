---
id: '06'
tenant: acme
title: Viewing bookings
audience: admin
---

# Reviewing Acme Physio bookings

Sign in with the Acme clinic admin account and open **Clinic bookings** at `/admin`.
Filter by **physiotherapist**, date or booking status, then apply the filters.
Dates refer to the clinic's Europe/London calendar day. Clear a filter to widen
the view; an empty list means no appointments match the current selection.

The table includes patient names and booking status. Only authorised Acme clinic
staff should use this page. Patients see their own appointments through **My bookings**.

## Blocking a physiotherapist's time

When a physiotherapist is away, for example on a course or off sick, open
**Blocked time** from `/admin` (it is at `/admin/blocks`). Choose the
physiotherapist, the date, and the **From** and **Until** times (Europe/London),
then choose **Block time**.

Clients can no longer book or move a session into any slot that overlaps the
blocked time. Sessions already booked in that time are listed under the block
and are **not** cancelled. BookIt does not email those clients, so contact them
yourself.

To make the time bookable again, choose **Remove block**.
