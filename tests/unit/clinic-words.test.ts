import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// BK-128: clients and staff read "session", the clinic's word, never "appointment".
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(tsx?|md)$/.test(name) ? [path] : [];
  });
}

describe('clinic words (BK-128)', () => {
  it.each(['src/app', 'src/server/notifications', 'src/server/bookings/errors.ts', 'docs/user-guide/acme'])(
    'shows no "appointment" in %s',
    (root) => {
      const paths = statSync(root).isDirectory() ? files(root) : [root];
      const offenders = paths.filter((path) =>
        readFileSync(path, 'utf8')
          .replace(/\]\([^)]*\)/g, '')
          .replace(/^.*-an-appointment.*$/gm, '')
          .match(/appointment/i),
      );
      expect(offenders).toEqual([]);
    },
  );
});
