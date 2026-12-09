PASS

## Summary
- Only staff can create or remove blocks. Both server actions call `requireAdmin()`, and `createTimeBlock` and `removeTimeBlock` check the actor's role again (EN-4). Tests prove that a client and an unknown actor are refused.
- No untrusted input reaches SQL, HTML or redirects unsafely. Form values go through a strict Zod schema, the raw `sql` fragment only uses column references, and redirect codes come from a fixed list.
- Nothing leaks to clients. The refusal does not give the reason for the absence, the logs hold only ids and counts, and no package, secret or real data was added.

## Details

**Who may see or change what (EN-4)**
- `src/app/admin/blocks/page.tsx` starts with `await requireAdmin()`, so only staff see patient names in the affected lists. `blockTimeAction` and `removeBlockAction` also call `requireAdmin()` first.
- `src/server/admin/blocks.ts` has `assertStaff`, which reloads the actor with `findUserById` and requires `role === 'admin'`. For create, this check runs inside the transaction. The integration tests cover a patient creating a block, a patient removing a block and an unknown actor id.
- Client-facing reads stay scoped as before. `listAvailableSlots` and `isSlotFree` only gain a `not exists` filter, and `listBookingsForPatient` is unchanged. A test confirms that one client sees nothing of another's booking after a block.
- The shared lock (`for share` in booking, `for no key update` in block creation) only adds a short wait. It exposes nothing to clients.

**Input handling**
- `parseTimeBlockInput` uses `z.strictObject`, with a uuid for the practitioner, a validated local date and an `HH:MM` regex for the times. Times that fall in a clock-change gap are refused, and the end must come after the start. `createTimeBlock` checks the uuid and the order again, and it refuses a practitioner that does not exist.
- `removeTimeBlock` checks `blockId` with `isUuid` before running a parameterised delete.
- `slotIsBlocked` in `src/server/slots/blocks.ts` uses Drizzle's `sql` template, which only interpolates table and column objects. No user values go into it.
- The redirect targets use `TimeBlockError.code`, which is limited to a fixed union. Anything that is not a `TimeBlockError` is rethrown through `withoutQueryDetails`. `blockErrorText` looks codes up with `Object.hasOwn`, so a query-string value cannot reach prototype keys. Everything is rendered through JSX escaping, with no `dangerouslySetInnerHTML`.

**Information disclosure, secrets and dependencies**
- The `slot_blocked` message ("that time is no longer available") does not say why, so the staff absence stays private.
- The `admin.block_created` and `admin.block_removed` logs carry only block and practitioner ids and a count. A test asserts that no patient name or email appears in them.
- The fixtures use seeded `.test` data and made-up uuids. There are no credentials or real data (EN-5).
- No new package was added. `pg` was already used by the existing concurrency tests (EN-8). Nothing under `.github/` changed.
- The migration only adds an empty table with an FK and a check. It does not touch existing stored data.

## Optional
- `removeTimeBlock` runs the staff check and the delete as two separate statements. This is harmless, because the role cannot change between them in a way that matters here, but putting both in one transaction would match `createTimeBlock`.
