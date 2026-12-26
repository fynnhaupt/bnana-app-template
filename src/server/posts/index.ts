// Posts: keeps the latest ones and answers the clients. They are only in memory, so they are gone when
// the resource restarts. A real app would save them.

const MAX_POSTS = 20;
const MAX_IMAGE_LENGTH = 1000;

/** The newest first. */
let posts: Post[] = [];
let lastPostId = 0;

/** A real app should also check that the photo is from a place it trusts: every player loads it. */
function isImage(this: void, value: unknown): value is string {
  return typeof value === 'string' && value !== '' && value.length <= MAX_IMAGE_LENGTH;
}

function addPost(this: void, player: number, image: string): void {
  lastPostId += 1;
  const post: Post = { id: lastPostId, author: GetPlayerName(player) ?? 'Unknown', image };
  posts = [post, ...posts].slice(0, MAX_POSTS);
}

function sendAnswer(this: void, player: number, requestId: number, isDone: boolean): void {
  const answer: PostsAnswer = { isDone, posts: posts.length > 0 ? posts : undefined };
  TriggerClientEvent('bnana-phone-app-template:answer', player, requestId, answer);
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
  });
}
