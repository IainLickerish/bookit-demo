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

## Blocking a physiotherapist’s time

In **Clinic bookings**, open **Block time** and choose the physiotherapist. Enter the
start and end dates and times in the clinic’s time zone. You can leave the reason
blank. Select **Block time** to save.

Clients cannot book or move a session into time that overlaps the block. If any
confirmed sessions overlap, the page lists the client names and session times.
Those bookings stay confirmed. Contact the clients to arrange another time.
