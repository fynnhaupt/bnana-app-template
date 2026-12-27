import { expect, test } from 'vitest';
import { startServer } from './game.ts';

const REFERENCE = 'photo:3f2b8c1e-9a4d-4e6f-8b7a-0c1d2e3f4a5b';
const URL = 'https://example.com/photos/1.webp?size=2#top';

test('keeps the reference or the URL of a photo, for everybody', async () => {
  const server = await startServer();
  server.connect(1, 'Ada');
  server.connect(2, 'Grace');

  expect(server.ask(1, 'post', REFERENCE)?.isDone).toBe(true);
  expect(server.ask(2, 'post', URL)?.isDone).toBe(true);

  expect(server.ask(1, 'getPosts')).toEqual({
    isDone: true,
    posts: [
      { id: 2, author: 'Grace', image: URL },
      { id: 1, author: 'Ada', image: REFERENCE }
    ]
  });
});

test('tells everybody about a new post, and only about that', async () => {
  const server = await startServer();
  server.connect(1, 'Ada');

  server.ask(1, 'getPosts');
  server.ask(1, 'post', 'no photo');
  expect(server.news).toEqual([]);

  server.ask(1, 'post', REFERENCE);
  expect(server.news).toEqual(['bnana-phone-app-template:posted']);
});

test.each([
  ['nothing', undefined],
  ['no text', 5],
  ['an empty text', ''],
  ['a reference without a uuid', 'photo:1'],
  ['more after the uuid', `${REFERENCE}0`],
  ['something before the reference', ` ${REFERENCE}`],
  ['the picture itself', 'data:image/jpeg;base64,/9j/4AAQ'],
  ['a script', 'javascript:alert(1)'],
  ['a URL without https', 'http://example.com/1.webp'],
  ['a URL with a space', 'https://example.com/1.webp onerror'],
  ['a URL that is too long', `https://example.com/${'a'.repeat(2048)}`]
])('refuses %s as a photo', async (_what, image) => {
  const server = await startServer();
  server.connect(1, 'Ada');

  expect(server.ask(1, 'post', image)).toEqual({ isDone: false });
});

test('keeps only the latest posts', async () => {
  const server = await startServer();
  server.connect(1, 'Ada');

  for (let post = 1; post <= 21; post += 1) server.ask(1, 'post', REFERENCE);

  const posts = server.ask(1, 'getPosts')?.posts ?? [];
  expect(posts.map(({ id }) => id)).toEqual(Array.from({ length: 20 }, (_, index) => 21 - index));
});
