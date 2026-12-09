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

Open **Blocked time** from **Clinic bookings** (`/admin/blocks`) to keep a physiotherapist
free for part of one day, for example for training. Choose the physiotherapist, the date
and the start and end times (Europe/London), then select **Block time**. Clients are no
longer offered any session that overlaps the blocked time, and cannot book or move into it.

Sessions already booked inside the blocked time stay booked and nobody is emailed. After
saving, the page lists those sessions under **Already booked in this time**, so the clinic
can contact the clients. Upcoming blocks are listed on the same page; select **Remove block**
to offer those times again.
