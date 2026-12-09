PASS

## Summary
- No screenshots were taken, so this is judged from the code. The new `/admin/blocks` page reuses the existing admin patterns and shared classes (`button`, `button-secondary`, `notice`, `alert`, the global label/input/select styles). It is consistent with `/admin`.
- The form uses `sm:grid-cols-2`, which collapses to a single column on a phone. The block rows wrap with `flex-wrap`. Messages are in `messages.ts` and use clinic wording ("physiotherapist", "session").
- Every element a test needs has a `data-testid`. Errors use `role="alert"` and notices use `role="status"`.

## Optional
- `src/app/admin/blocks/page.tsx`: the affected-clients list shows only name and time. Staff have to contact these clients, so showing a contact detail would help. This is not required by the examples.
- The block row card uses `border-slate-200 bg-white p-4`, which is a one-off style, not a shared class. It is acceptable but is not an existing component.
- The "Back to bookings" link and the admin page link row differ slightly in style. This is harmless.
