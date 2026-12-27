// Posts: the app asks with a NUI callback, and this asks the server and passes its answer on.
// When the server tells of a new post, it tells the app.

const ANSWER_TIMEOUT = 10_000; // ms

type Reply = (this: void, answer: PostsAnswer) => void;

/** The requests the server hasn't answered yet, by their id. */
const waiting = new Map<number, Reply>();
let lastRequestId = 0;

/** Keeps `reply` until the server answers, or until that takes too long, and returns the request's id. */
function waitForAnswer(this: void, reply: Reply): number {
  lastRequestId += 1;
  const requestId = lastRequestId;
  waiting.set(requestId, reply);
  SetTimeout(ANSWER_TIMEOUT, () => answer(requestId, { isDone: false }));
  return requestId;
}

/** Does nothing for a request that has its answer already. */
function answer(this: void, requestId: number, result: PostsAnswer): void {
  const reply = waiting.get(requestId);
  if (reply === undefined) return;

  waiting.delete(requestId);
  reply(result);
}

/**
 * Tells the app that there is a new post. The app only hears it while it is open, and loads the posts by
 * itself when it opens, so nothing is lost if this fails: when the phone isn't there, or is too old for news.
 */
function tellApp(this: void): void {
  try {
    exports['bnana-phone-core'].sendToApp('posted');
  } catch {
    // Not printed, as it would be with every post.
  }
}

export function startPosts(this: void): void {
  RegisterNUICallback('getPosts', (_data, cb) => {
    TriggerServerEvent('bnana-phone-app-template:getPosts', waitForAnswer(cb));
  });

  RegisterNUICallback('post', (data, cb) => {
    TriggerServerEvent('bnana-phone-app-template:post', waitForAnswer(cb), data.image);
  });

  RegisterNetEvent('bnana-phone-app-template:answer');
  AddEventHandler('bnana-phone-app-template:answer', answer);

  RegisterNetEvent('bnana-phone-app-template:posted');
  AddEventHandler('bnana-phone-app-template:posted', tellApp);
}
