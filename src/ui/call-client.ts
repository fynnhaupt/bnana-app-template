import { callResource } from '@bnana-phone/kit';

/**
 * Calls a NUI callback of our client script. `callResource` of the kit knows neither the payload nor
 * the answer, so this takes their types from `src/client/types/nui-callbacks.d.ts`. That is only a
 * promise of our own client script: nothing checks the answer here.
 */
export function callClient<Name extends keyof AmericasmNuiCallbacks>(
  name: Name,
  ...[payload]: Record<string, never> extends AmericasmNuiPayload<Name>
    ? []
    : [payload: AmericasmNuiPayload<Name>]
): Promise<AmericasmNuiReplyData<Name>> {
  return callResource(name, payload) as Promise<AmericasmNuiReplyData<Name>>;
}
