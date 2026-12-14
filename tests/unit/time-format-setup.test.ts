import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('creates configurable date and time formatters in one place', () => {
  const file = new URL('../../src/lib/time.ts', import.meta.url);
  const source = ts.createSourceFile(file.pathname, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
  const setupSites: string[] = [];

  function visit(node: ts.Node): void {
    // Validation only checks whether Intl accepts the zone.
    if (ts.isFunctionDeclaration(node) && node.name?.getText(source) === 'isValidTimeZone') {
      return;
    }

    if (ts.isNewExpression(node) && node.expression.getText(source) === 'Intl.DateTimeFormat') {
      const options = node.arguments?.[1];
      // Formatting a calendar date always uses UTC and needs no per-zone setup.
      const hasFixedZone =
        options &&
        ts.isObjectLiteralExpression(options) &&
        options.properties.some(
          (property) =>
            ts.isPropertyAssignment(property) &&
            property.name.getText(source) === 'timeZone' &&
            ts.isStringLiteralLike(property.initializer),
        );
      if (!hasFixedZone) {
        setupSites.push(node.getText(source));
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(source);
  expect(setupSites).toHaveLength(1);
});
