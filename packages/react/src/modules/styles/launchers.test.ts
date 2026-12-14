// Checks that the floating launcher's ripple respects reduced motion.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('the launcher\'s reduced motion rule stops the ripple on the button\'s pseudo-elements', () => {
  const css = readFileSync(fileURLToPath(new URL('./launchers.css', import.meta.url)), 'utf8');
  const reducedMotion = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)^\}/m)?.[1];
  assert.ok(reducedMotion, 'Expected a reduced motion media block');
  assert.ok(reducedMotion.includes('.aic-fab::before'), 'Reduced motion is missing .aic-fab::before');
  assert.ok(reducedMotion.includes('.aic-fab::after'), 'Reduced motion is missing .aic-fab::after');
});
