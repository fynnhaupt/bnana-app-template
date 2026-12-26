## Project

A template for a custom app of the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM). The app is a resource with client and server scripts in TypeScript, compiled to Lua by TypeScriptToLua, and a React module that the phone loads into its own page. The phone (`bnana-phone-core`) can't load custom apps yet, and `bnana-phone-data` can't register them, so nothing here has run in the phone.

## Stack

pnpm, Node 26.

- Language: TypeScript 6
- Scripts: `typescript-to-lua`, Lua 5.4 target, one Lua bundle per side
- App: React 19 and `@bnana-phone/kit`, both provided by the phone; built with Vite 8 into one ES module
- Types: `@americasm-sdk/tstl-types` (scripts), `@americasm-sdk/ts-types` (app)
- Tooling: `eslint` (`typescript-eslint`, React Hooks), `prettier`, `husky`, `lint-staged`

There are no tests.

## Layout

- `src/ui/` — the app, built to `dist/ui/app.js` and `dist/ui/app.css`; `main.ts` exports it as `default`, `call-client.ts` calls the client script
- `src/client/` — client script, bundled to `dist/client.lua`
- `src/server/` — server script, bundled to `dist/server.lua`
- Inside, both are built the same way (rules under [Scripts](#scripts)): `main.ts` only starts the features, `<feature>/` has one folder per feature with its `index.ts`, and `types/` the declaration files of the side
- `src/shared/types/` — types that the app and both scripts use; there is no shared script
- `stream/` — streamed assets, optional; copied into `build/` when it exists and declared under `[stream]` in `resource.toml`
- `scripts/` — Node build helpers: `clean.ts` removes `dist/`, `check-app.ts` checks what `app.js` imports and looks for a React inside it, `pack.ts` copies `dist/`, `stream/` (if present), `resource.toml`, README and license into `build/`, `version.ts` copies the version into `resource.toml`
- `resource.toml` — the resource manifest; see https://americasm.tech/docs#manifest
- `tsconfig.*.json` — one project per target: `client`, `server` (TSTL), `ui` (Vite), `node` (`vite.config.ts` and `scripts/`)

`dist/` and `build/` are generated; do not edit them. When you add a script file or an asset, check that `resource.toml` still lists what the resource needs.

## Commands

| Command           | Purpose                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `pnpm dev`        | Watch and rebuild the app and both Lua bundles                           |
| `pnpm build`      | Clean `dist/`, build the app and the Lua bundles, pack into `build/`     |
| `pnpm build:ui`   | Build only the app and check it; same for `build:client`, `build:server` |
| `pnpm type-check` | Types of `vite.config.ts` and `scripts/`                                 |
| `pnpm lint`       | ESLint, zero warnings allowed                                            |
| `pnpm lint:fix`   | ESLint with fixes                                                        |
| `pnpm format`     | Prettier check                                                           |
| `pnpm format:fix` | Prettier                                                                 |

TSTL reports type errors of the scripts when it compiles, and `vite-plugin-checker` those of the app when Vite builds it. `pnpm type-check` covers what neither sees: `vite.config.ts` and `scripts/`.

A Husky pre-commit hook runs lint-staged: ESLint with fixes and Prettier on staged code, Prettier on other staged files.

## Conventions

- Run `pnpm lint`, `pnpm format`, `pnpm type-check` and `pnpm build` before you call a change done.
- This is a template people learn from: keep the example small, and keep the list under "Using this template" in the README complete when a new place names the template.

### App

- React and the kit come from the phone. Never bundle either, and add no library that does: hooks fail with two copies of React. React's types are only a dev dependency.
- Build screens from the components of the kit. Styles go in CSS modules, so that they only apply inside the app.
- The app has no page: call the client script with `callClient` of `src/ui/call-client.ts`, which knows the types of its callbacks, not with `callResource` of the kit. `SendNUIMessage` doesn't reach it.
- The screens are unmounted while another app is open.
- What is drawn on a canvas doesn't show on the phone: use SVG or elements.

### Scripts

For `src/client` and `src/server`:

- `main.ts` only calls the `start<Feature>()` of each feature. It has no logic of its own.
- A feature is a folder, also when it is small. Its `index.ts` exports `start<Feature>()`, which registers its events and NUI callbacks. A feature that runs on more than one side has the same folder name on each, such as `posts/`.
- Nothing happens on import: a file has only constants, state and functions at its top level.
- A feature imports from another one only through its `index.ts`. Never export a `let`.
- A side never imports from the other one; they talk through events.
- The server decides, the client only asks. A client can send anything, so the server checks the type of every argument of a net event, and takes the player from `source`, never from the arguments.
- Declare events and NUI callbacks once, in `types/` of the side that handles or registers them, and name that file in the comment. Prefix events with the name of the resource.
- Write `this: void` first in every named function, so TypeScriptToLua calls it with `.` and not `:`.
- Use only what TypeScriptToLua supports, and no Node or DOM APIs.
- File names are in kebab-case and don't repeat the name of their folder.
