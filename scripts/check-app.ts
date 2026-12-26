import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseAst } from 'vite';

// The phone hands its own React and kit to the app. With a copy of either in `app.js`, the build works
// but the hooks fail in the game. So this checks that both are still imported and nothing else is, and
// looks for a React that a library brought along. An `import()` of a computed name isn't checked.
const KIT = '@bnana-phone/kit';
const PROVIDED = /^(react(-dom)?(\/.*)?|@bnana-phone\/kit)$/;
// What minifying leaves of a React: its internals, if anything uses them, and how its hooks call the
// renderer, `x.H.useState()` since React 19 and `x.current.useState()` before.
const REACT_INSIDE = /__(CLIENT|SECRET)_INTERNALS_DO_NOT_USE|\.(H|current)\.use[A-Z]\w*\(/;

const file = join(resolve(import.meta.dirname, '..'), 'dist/ui/app.js');
const code = readFileSync(file, 'utf8');

const imports = new Set<string>();
const dynamicImports = new Set<string>();

// Only to walk the tree: JSON.stringify calls this for everything in it.
JSON.stringify(parseAst(code), (_key, value: unknown) => {
  if (typeof value === 'bigint') return String(value);
  if (typeof value !== 'object' || value === null || !('type' in value)) return value;
  if (!('source' in value)) return value;
  const name = getText(value.source);
  if (name !== undefined) {
    (value.type === 'ImportExpression' ? dynamicImports : imports).add(name);
  }
  return value;
});

/** The text of a string in the code, also of one in backticks, as minifying writes them. */
function getText(node: unknown): string | undefined {
  const { type, value, quasis } = (node ?? {}) as {
    type?: string;
    value?: unknown;
    quasis?: { value: { cooked: string } }[];
  };
  if (type === 'Literal' && typeof value === 'string') return value;
  if (type === 'TemplateLiteral' && quasis?.length === 1) return quasis[0]?.value.cooked;
  return undefined;
}

const problems = [...new Set([...imports, ...dynamicImports])]
  .filter((name) => !PROVIDED.test(name))
  .map((name) => `It imports "${name}", which the phone doesn't provide.`);
if (!imports.has(KIT)) problems.push(`It doesn't import "${KIT}": is a copy of it inside?`);
if (!imports.has('react') && !imports.has('react/jsx-runtime')) {
  problems.push(`It doesn't import React: is a copy of it inside?`);
}
if (REACT_INSIDE.test(code)) {
  problems.push('It seems to have a React of its own inside: which library brings it?');
}

if (problems.length > 0) {
  console.error(`${file} would not work in the phone:\n${problems.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`app.js imports only what the phone provides: ${[...imports].join(', ')}`);
}
