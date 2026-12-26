# Bnana Phone app template

## What is this?

A starter resource for your own app on the Bnana Phone, a phone for [AmericasM](https://github.com/Vonsek/AmericasM). You write the app with React and the kit of the phone, and its client and server scripts in TypeScript, which [TypeScriptToLua](https://typescripttolua.github.io) compiles to Lua.

An app is a resource of its own, but it has no NUI page. It brings a JavaScript module, `app.js`, which the phone loads into its own page and shows like a built-in app.

The example lets the player choose a photo and post it, and shows what everybody has posted:

1. The app calls a NUI callback of its client script, with `callResource` of the kit.
2. The client script asks the server script with a net event.
3. The server script checks the request, keeps the post and answers.

> **The phone can't load apps of others yet.** You can build this template, but not see your app in the game. Still planned:
>
> - `bnana-phone-core`, the phone, loads the module of an app and gives it React and the kit.
> - `bnana-phone-data`, the data resource of the phone, takes the registration of an app. So this template doesn't register its app yet.
>
> The names of the kit are a draft and can change until then.

## Getting started

Requires [Node.js](https://nodejs.org) 26 and [pnpm](https://pnpm.io).

1. Create your repository from this template, or clone it.
2. Make it yours, as described in [Using this template](#using-this-template).
3. Install the dependencies:

   ```sh
   pnpm install
   ```

4. Build the resource:

   ```sh
   pnpm build
   ```

The finished resource is in `build/`. It needs `bnana-phone-data` on the server and doesn't start without it.

## Using this template

A few files still point to this template. Change them for your app:

| File                     | What to change                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `resource.toml`          | `name`, `author` and `description` of your resource; set `version` to `0.0.0`, later releases set it |
| `package.json`           | `name`, `description`, `license` and `repository.url`; set `version` to `0.0.0`                      |
| `.changeset/config.json` | `repo` in the `changelog` entry, as `owner/repository`, so changelog links work                      |
| `src/**/*`               | The `bnana-phone-app-template` prefix of the events, in the scripts and in `types/`                  |
| `LICENSE`                | Keep its notice, and add your own next to it                                                         |
| `README.md`, `AGENTS.md` | What they say about the template                                                                     |

If the template came with a `CHANGELOG.md`, delete it, so your changelog starts with your first release.

For releases, let GitHub Actions open pull requests: in your repository, go to **Settings → Actions → General** and turn on **Allow GitHub Actions to create and approve pull requests**.

## Layout

| Path                | Contents                                           | Output                         |
| ------------------- | -------------------------------------------------- | ------------------------------ |
| `src/ui/`           | The app (React)                                    | `dist/ui/app.js` and `app.css` |
| `src/client/`       | Client script, entry `main.ts`                     | `dist/client.lua`              |
| `src/server/`       | Server script, entry `main.ts`                     | `dist/server.lua`              |
| `src/shared/types/` | Types that all of them use                         |                                |
| `resource.toml`     | Resource manifest                                  | Copied to `build/`             |
| `stream/`           | Streamed assets, optional                          | Copied to `build/`             |
| `scripts/`          | Build helpers that clean `dist/` and pack `build/` |                                |

### The app

- `main.ts` exports the app, with the screen it starts with, and `posts.tsx` is that screen. `call-client.ts` calls the client script, with the types of its callbacks.
- The build leaves React and the kit out of `app.js`, and the phone hands over its own: with two copies of React, hooks fail. So React is not a dependency here, only its types are, and you can't use a library that brings a React of its own.
- The styles are in a CSS module, so they only apply inside the app.
- The screens of an app are gone while another app is open, and so is what they keep in `useState`.
- The app has no page, so `SendNUIMessage` of its client script doesn't reach it.
- It runs in the page of the phone. An endless loop in it freezes the phone.

### The scripts

Each script folder is a separate TypeScript project with only its own side's types. Its `main.ts` only starts the features. A feature is a folder, such as `posts/`, whose `index.ts` exports `start<Feature>()`.

The scripts run as Lua, not JavaScript: use the AmericasM API and the language features TypeScriptToLua supports, not Node.js or browser APIs. See TypeScriptToLua's [caveats](https://typescripttolua.github.io/docs/caveats).

A client can send anything. So the server checks every argument of a net event, and takes the player from `source`, never from the arguments.

There is no shared script, as the example doesn't need one. To add one, take `tsconfig.shared.json` and the `shared` scripts of `package.json` from [americasm-tstl-template](https://github.com/fynnhaupt/americasm-tstl-template), and list `dist/shared.lua` in `resource.toml`.

### The manifest

`resource.toml` has no `page`, but two entries under `[nui]`:

- `files` lists the built app, so that players download it.
- `callback_strict_mode = false` lets the page of the phone call the NUI callbacks of your resource. So can the page of every other resource. Strict mode is on by default, and then only a page of your own resource can. The manifest docs don't list this setting.

The rest of the format is described in the [manifest docs](https://americasm.tech/docs#manifest).

## Types

Types come from the [AmericasM SDK](https://github.com/fynnhaupt/americasm-sdk): [`@americasm-sdk/tstl-types`](https://www.npmjs.com/package/@americasm-sdk/tstl-types) for the scripts and [`@americasm-sdk/ts-types`](https://www.npmjs.com/package/@americasm-sdk/ts-types) for the app. Those of the kit come from `@bnana-phone/kit` in the [Bnana Phone SDK](https://github.com/fynnhaupt/bnana-phone-sdk), which also has the Vite plugin that builds the app.

Declare your own events and callbacks once, on the side that handles them:

| File                                  | Declare here                                  | Interface               | Seen by             |
| ------------------------------------- | --------------------------------------------- | ----------------------- | ------------------- |
| `src/client/types/nui-callbacks.d.ts` | NUI callbacks that the app calls              | `AmericasmNuiCallbacks` | Client, app         |
| `src/client/types/events.d.ts`        | Events that client scripts handle             | `AmericasmClientEvents` | Client              |
| `src/server/types/events.d.ts`        | Events that server scripts handle             | `AmericasmServerEvents` | Server              |
| `src/shared/types/`                   | Types of your own that these declarations use |                         | Client, server, app |

Other resources use the same event names, so prefix yours with the name of your resource. NUI callbacks need no prefix, as the phone calls them at your resource only.

Write `this: void` first in each function of the scripts, so TypeScriptToLua calls it with `.` and not `:`.

## Development

Run these from the root:

| Command           | What it does                                                             |
| ----------------- | ------------------------------------------------------------------------ |
| `pnpm dev`        | Rebuild the app and the Lua bundles into `dist/` whenever a file changes |
| `pnpm build`      | Clean `dist/`, build everything, and pack the resource into `build/`     |
| `pnpm type-check` | Check the types of `vite.config.ts` and `scripts/`                       |
| `pnpm lint`       | Lint with ESLint                                                         |
| `pnpm lint:fix`   | Lint and fix with ESLint                                                 |
| `pnpm format`     | Check formatting with Prettier                                           |
| `pnpm format:fix` | Fix formatting with Prettier                                             |

To build one part only, run `pnpm build:ui`, `pnpm build:client` or `pnpm build:server`. `pnpm build:ui` also checks that `app.js` still imports React and the kit and nothing else, and looks for a React that a library brought along.

Type errors are reported by TypeScriptToLua when it compiles the scripts, and by Vite when it builds the app. `pnpm type-check` covers the rest, the build itself. There are no tests.

A pre-commit hook runs ESLint and Prettier on staged files.

## Releases

Releases are made with [Changesets](https://github.com/changesets/changesets):

1. With each change, run `pnpm changeset`, pick the bump and describe the change. Commit the file it adds to `.changeset/`.
2. When it lands on `main`, the Deploy workflow opens a "Version Packages" pull request that raises the version in `package.json` and `resource.toml` and writes `CHANGELOG.md`.
3. When you merge that pull request, the workflow lints, builds, tags `v<version>` and attaches the packed resource to the GitHub release as `<name>.zip`.

## License

[MIT](LICENSE)
