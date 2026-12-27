import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { CustomApp } from '@bnana-phone/contracts';
import { onTestFinished } from 'vitest';
import { LuaFactory } from 'wasmoon';
import { SERVER_BUNDLE } from './build.ts';

type DataState = 'running' | 'old' | 'stopped';

interface Answer {
  name: string;
  player: number;
  requestId: number;
  answer: { isDone: boolean; posts?: { id: number; author: string; image: string }[] };
}

/** The functions of `game.lua`. An empty table comes back as `{}`, also for a list. */
type Fake = {
  run: (resourceName: string, code: string) => void;
  connect: (player: number, name: string) => void;
  setData: (state: DataState) => void;
  startResource: (name: string) => void;
  send: (player: number, name: string, ...args: unknown[]) => void;
  getApps: () => unknown;
  getAnswers: () => unknown;
  getNews: () => unknown;
  getPrinted: () => unknown;
};

const root = resolve(import.meta.dirname, '../..');
const FAKE_GAME = readFileSync(join(import.meta.dirname, 'game.lua'), 'utf8');

const RESOURCE_NAME = /^name = "(.+)"$/m.exec(
  readFileSync(join(root, 'resource.toml'), 'utf8')
)![1];

function toList<Item>(table: unknown): Item[] {
  return Array.isArray(table) ? (table as Item[]) : [];
}

/** Starts the server script in a Lua VM of its own, until the test ends. */
export async function startServer({ data = 'running' }: { data?: DataState } = {}) {
  const engine = await new LuaFactory().createEngine({ enableProxy: false });
  onTestFinished(() => engine.global.close());
  engine.doStringSync(FAKE_GAME);
  const fake = engine.global.get('fake') as Fake;
  fake.setData(data);
  fake.run(RESOURCE_NAME, readFileSync(SERVER_BUNDLE, 'utf8'));
  let lastRequestId = 0;

  return {
    connect: fake.connect,
    setData: fake.setData,
    /** Another resource starts, or starts again. */
    startResource: fake.startResource,
    /** Sends an event as the client script does. Returns the answer, or nothing if there is none. */
    ask(player: number, event: 'getPosts' | 'post', ...args: unknown[]) {
      lastRequestId += 1;
      const requestId = lastRequestId;
      fake.send(player, `${RESOURCE_NAME}:${event}`, requestId, ...args);
      return toList<Answer>(fake.getAnswers()).find(
        (answer) => answer.player === player && answer.requestId === requestId
      )?.answer;
    },

    /** The calls of `registerApp`, the oldest first. */
    get apps() {
      return toList<CustomApp>(fake.getApps());
    },
    /** The names of the events that went to every client, the oldest first. */
    get news() {
      return toList<string>(fake.getNews());
    },
    get printed() {
      return toList<string>(fake.getPrinted());
    }
  };
}
