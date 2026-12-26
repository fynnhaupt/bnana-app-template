import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseAst } from 'vite';

// The page of the phone can't resolve an import, so `app.js` may have none: the plugin of the kit makes
// it take React and the kit from the phone when it is loaded. The plugin fails the build on imports it
// knows of. This looks at the finished file, and for a React that a library brought along: with two
// copies the build works, but the hooks fail in the game.

// How the app asks the phone, in the code that the plugin adds.
const PHONE = 'bnana-phone';
// What minifying leaves of a React: its internals, if anything uses them, and how its hooks call the
// renderer, `x.H.useState()` since React 19 and `x.current.useState()` before.
const REACT_INSIDE = /__(CLIENT|SECRET)_INTERNALS_DO_NOT_USE|\.(H|current)\.use[A-Z]\w*\(/;

const file = join(resolve(import.meta.dirname, '..'), 'dist/ui/app.js');
const code = readFileSync(file, 'utf8');

/** What the file imports, or exports from elsewhere. An `import()` counts, also of a computed name. */
const imports = new Set<string>();
let hasDefault = false;
let asksPhone = false;

// Only to walk the tree: JSON.stringify calls this for everything in it.
JSON.stringify(parseAst(code), (_key, value: unknown) => {
  if (typeof value === 'bigint') return String(value);
  if (typeof value !== 'object' || value === null || !('type' in value)) return value;

  if ('source' in value && value.source !== null) {
    imports.add(getText(value.source) ?? 'a computed name');
  }
  if (value.type === 'ExportDefaultDeclaration') hasDefault = true;
  if (value.type === 'ExportSpecifier' && 'exported' in value) {
    if ((value.exported as { name?: string }).name === 'default') hasDefault = true;
  }
  if (getText(value) === PHONE) asksPhone = true;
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

const problems = [...imports].map(
  (name) => `It imports ${name}, but the phone can't resolve imports. Is there an \`external\`?`
);
if (!asksPhone) {
  problems.push(
    "It doesn't take React and the kit from the phone. Is `phoneApp` in vite.config.ts?"
  );
}
if (!hasDefault) problems.push('It has no default export, which is the app.');
if (REACT_INSIDE.test(code)) {
  problems.push('It seems to have a React of its own inside: which library brings it?');
}

if (problems.length > 0) {
  console.error(`${file} would not work in the phone:\n${problems.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('app.js has no imports, and takes React and the kit from the phone.');
}
