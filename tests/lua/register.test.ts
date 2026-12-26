import { expect, test } from 'vitest';
import { RESOURCE_NAME, startServer } from './game.ts';

const DATA = 'bnana-phone-data';

test('registers the app at the start', async () => {
  const server = await startServer();

  expect(server.apps).toEqual([
    expect.objectContaining({
      id: 'posts',
      kit: 1,
      module: 'dist/ui/app.js',
      styles: 'dist/ui/app.css',
      handles: { 'photo.share': 'NewPost' }
    })
  ]);
  expect(server.printed).toEqual([]);
});

test('keeps to the lengths that the phone allows', async () => {
  const [app] = (await startServer()).apps;

  expect(app.id).toMatch(/^[a-z][a-z0-9-]{1,31}$/);
  expect(app.name.length).toBeLessThanOrEqual(12);
  expect(app.tagline?.length).toBeLessThanOrEqual(40);
  expect(app.about?.length).toBeLessThanOrEqual(140);
});

test('registers again when the data resource restarts, and only then', async () => {
  const server = await startServer();

  server.startResource('another-resource');
  expect(server.apps).toHaveLength(1);

  server.startResource(DATA);
  expect(server.apps).toHaveLength(2);
});

test('says so when the data resource is not there, and registers once it is', async () => {
  const server = await startServer({ data: 'stopped' });

  expect(server.printed).toEqual([
    expect.stringMatching(
      `^${RESOURCE_NAME}: The app "Posts" is not on the phone: ${DATA} isn't running`
    )
  ]);
  // The rest works all the same.
  expect(server.ask(1, 'getPosts')).toEqual({ isDone: true });

  server.setData('running');
  server.startResource(DATA);
  expect(server.apps).toHaveLength(1);
});

test('says so when the data resource takes no apps yet', async () => {
  const server = await startServer({ data: 'old' });

  expect(server.printed).toEqual([expect.stringContaining('Is it too old for apps of others?')]);
});
