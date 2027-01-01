/**
 * ahpd's own update command over AHP: plan 09 task 03, released in ahpd 0.13.0
 * as its daemon/35. With `check` it answers, changing nothing, whether this
 * connection may update the daemon; with a version it installs that version
 * and restarts, answering before the restart drops the connection.
 */

import { t } from '../i18n.js';

/** The AHP method of ahpd's update command. */
export const UPDATE_METHOD = 'x-ahpd/update';

export interface UpdateParams {
  version?: string;
  check?: boolean;
  force?: boolean;
}

/**
 * What sends a request on a host's connection: the `HostClientHandle` of a
 * `MultiHostClient`, whose typed `request` knows only the protocol's own
 * methods, so ahpd's is sent through this looser shape.
 */
export interface Requester {
  request(method: string, params: unknown): Promise<unknown>;
}

/** ahpd's answer to a check: it may be updated, or why not, in ahpd's words, when it says. */
export type UpdateCheck = { may: true } | { may: false; why: string | null };

/** JSON-RPC's code for a method the server does not have. */
const METHOD_NOT_FOUND = -32601;

/** Reads ahpd's answer to a check. A malformed answer is a no without a reason. */
export function readCheck(answer: unknown): UpdateCheck {
  const { may, why } = (typeof answer === 'object' && answer !== null ? answer : {}) as { may?: unknown; why?: unknown };
  if (may === true) return { may: true };
  return { may: false, why: typeof why === 'string' && why !== '' ? why : null };
}

/** Sends the command on `client`. */
export function requestUpdate(client: Requester, params: UpdateParams): Promise<unknown> {
  return client.request(UPDATE_METHOD, params);
}

/**
 * Asks with `check` about `version`, the one the row would install, so ahpd
 * answers about that version and asks npm nothing of its own. The check is
 * forced: a running turn is no reason to hide Update, since the list asks the
 * person before it updates over one. An ahpd without the command, a token it
 * refuses, or a check that fails for any other reason is a no with that reason.
 */
export async function checkUpdate(client: Requester, version: string): Promise<UpdateCheck> {
  try {
    return readCheck(await requestUpdate(client, { version, check: true, force: true }));
  } catch (err) {
    const { code, message } = (typeof err === 'object' && err !== null ? err : {}) as { code?: unknown; message?: unknown };
    if (code === METHOD_NOT_FOUND) return { may: false, why: t('hosts.noUpdateCommand') };
    return { may: false, why: typeof message === 'string' ? message : String(err) };
  }
}
