// Posts: keeps the latest ones and answers the clients. They are only in memory, so they are gone when
// the resource restarts. A real app would save them: the text in `image` is all it needs of a photo.

import { isImage } from './image';

const MAX_POSTS = 20;

/** The newest first. */
let posts: Post[] = [];
let lastPostId = 0;

function addPost(this: void, player: number, image: string): void {
  lastPostId += 1;
  const post: Post = { id: lastPostId, author: GetPlayerName(player) ?? 'Unknown', image };
  posts = [post, ...posts].slice(0, MAX_POSTS);
}

function sendAnswer(this: void, player: number, requestId: number, isDone: boolean): void {
  const answer: PostsAnswer = { isDone, posts: posts.length > 0 ? posts : undefined };
  TriggerClientEvent('bnana-phone-app-template:answer', player, requestId, answer);
}

/** Tells every client, so that an app that shows the posts loads them again. */
function tellEverybody(this: void): void {
  TriggerClientEvent('bnana-phone-app-template:posted', -1);
}

export function startPosts(this: void): void {
  // A client can send anything: check the arguments before you use them. Who it is comes from `source`,
  // never from the arguments. It is set for every net event; the check narrows its type, which is
  // `undefined` before the first handler.
  RegisterNetEvent('bnana-phone-app-template:getPosts');
  AddEventHandler('bnana-phone-app-template:getPosts', (requestId) => {
    if (typeof requestId !== 'number' || source === undefined) return;

    sendAnswer(source, requestId, true);
  });

  RegisterNetEvent('bnana-phone-app-template:post');
  AddEventHandler('bnana-phone-app-template:post', (requestId, image) => {
    if (typeof requestId !== 'number' || source === undefined) return;

    const isDone = isImage(image);
    if (isDone) addPost(source, image);
    sendAnswer(source, requestId, isDone);
    if (isDone) tellEverybody();
  });
}
