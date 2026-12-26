// Posts: the app asks with a NUI callback, and this asks the server and passes its answer on.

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

export function startPosts(this: void): void {
  RegisterNUICallback('getPosts', (_data, cb) => {
    TriggerServerEvent('bnana-phone-app-template:getPosts', waitForAnswer(cb));
  });

  RegisterNUICallback('post', (data, cb) => {
    TriggerServerEvent('bnana-phone-app-template:post', waitForAnswer(cb), data.image);
  });

  RegisterNetEvent('bnana-phone-app-template:answer');
  AddEventHandler('bnana-phone-app-template:answer', answer);
}
