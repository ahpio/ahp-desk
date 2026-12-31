import { ClientClosedError, RpcError, RpcTimeoutError, TransportError } from '@microsoft/agent-host-protocol/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '../i18n.js';
import type { ShellHost } from './ipc.js';
import { createHostStatuses, UpdateLate, type HostStatuses } from './status.js';

const MINUTE = 60 * 1000;

/** One host's connection, and what its ahpd answers; the client below reads it. */
const ahpd = vi.hoisted(() => ({
  version: '0.14.0',
  state: 'connecting',
  /** What the update request rejects with, or `null` when ahpd answers it and restarts. */
  error: null as Error | null,
  connect: async () => {},
}));

vi.mock('@tauri-apps/api/core', () => ({ invoke: () => Promise.resolve(null) }));

vi.mock('@microsoft/agent-host-protocol/ws', () => ({
  WebSocketTransport: {
    connect: async () => ({
      send: async () => {},
      close: async () => {},
      recv: async () => ({ kind: 'parsed', message: { result: { serverInfo: { name: 'ahpd', version: ahpd.version } } } }),
    }),
  },
}));

vi.mock('@microsoft/agent-host-protocol/hosts', () => ({
  MultiHostClient: class {
    async *hostEvents() {}
    async *events() {}
    hostsSnapshot = () => [];
    aggregatedSessions = () => [];
    added = false;
    async addHost(config: { id: string; transportFactory: (id: string) => Promise<{ recv(): Promise<unknown> }> }) {
      this.added = true;
      ahpd.connect = async () => {
        await (await config.transportFactory(config.id)).recv();
        ahpd.state = 'connected';
      };
      await ahpd.connect();
    }
    host = () => (this.added ? { state: { status: ahpd.state }, lastError: null } : undefined);
    client = () => ({
      rawClient: () => this,
      request: async (_method: string, params: { check?: boolean }) => {
        if (params.check === true) return { may: true };
        if (ahpd.error !== null) throw ahpd.error;
        ahpd.state = 'disconnected';
        return { restarting: true };
      },
    });
  },
}));

const local: ShellHost = { id: 'l', name: 'This computer', kind: 'local', url: 'ws://127.0.0.1:9187' };

/** The local ahpd, started again on `version`. */
const comesBack = (version: string) => {
  ahpd.version = version;
  return ahpd.connect();
};

describe('updateHost through ahpd', () => {
  let statuses: HostStatuses;
  /** What the update ended with: `'pending'`, `'done'`, or its error. */
  let end: unknown;
  const update = () => {
    end = 'pending';
    statuses.updateHost(local, '0.18.0', false).then(
      () => (end = 'done'),
      (err: unknown) => (end = err),
    );
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    // No language picked, on an English system.
    vi.stubGlobal('localStorage', { getItem: () => null });
    vi.stubGlobal('navigator', { languages: ['en-US'] });
    vi.stubGlobal('document', { documentElement: {} });
    ahpd.version = '0.14.0';
    ahpd.error = null;
    statuses = createHostStatuses(() => {});
    await statuses.sync([local]);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('is done, with no error, for an ahpd back after more than 3 minutes', async () => {
    update();
    await vi.advanceTimersByTimeAsync(3 * MINUTE + 3000);
    expect(end).toBe('pending');
    await comesBack('0.18.0');
    await vi.advanceTimersByTimeAsync(1000);
    expect(end).toBe('done');
  });

  it('says ahpd is not back yet, not that the update failed, when the wait runs out', async () => {
    update();
    await vi.advanceTimersByTimeAsync(10 * MINUTE + 1000);
    expect(end).toBeInstanceOf(Error);
    expect((end as Error).message).toBe('ahpd was asked to update to 0.18.0, but is not connected on it yet.');
  });

  it('names the host and version it waits for, so a late return can clear the message', async () => {
    update();
    await vi.advanceTimersByTimeAsync(10 * MINUTE + 1000);
    const late = end as UpdateLate;
    expect(late).toBeInstanceOf(UpdateLate);
    expect(statuses.isBack(late.hostId, late.version)).toBe(false);
    await comesBack('0.14.0');
    expect(statuses.isBack(late.hostId, late.version)).toBe(false);
    await comesBack('0.18.0');
    expect(statuses.isBack(late.hostId, late.version)).toBe(true);
  });

  it.each([
    ['no answer came in time', new RpcTimeoutError('x-ahpd/update', 30000)],
    ['the connection dropped before the answer', new TransportError('closed', 'transport closed')],
  ])('waits for ahpd when %s, since that is no refusal', async (_why, error) => {
    ahpd.error = error;
    update();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(end).toBe('pending');
    await comesBack('0.18.0');
    await vi.advanceTimersByTimeAsync(1000);
    expect(end).toBe('done');
  });

  it('is late, not failed, when no answer came in time and ahpd never comes back', async () => {
    ahpd.error = new RpcTimeoutError('x-ahpd/update', 30000);
    update();
    await vi.advanceTimersByTimeAsync(10 * MINUTE + 1000);
    expect(end).toBeInstanceOf(UpdateLate);
  });

  it.each([
    ['ahpd refuses it', new RpcError(-32000, 'a turn is running')],
    ['the desk closed the connection', new ClientClosedError()],
  ])('still says the update failed, and why, when %s', async (_why, error) => {
    ahpd.error = error;
    update();
    await vi.advanceTimersByTimeAsync(0);
    expect(end).not.toBeInstanceOf(UpdateLate);
    expect((end as Error).message).toBe(t('hosts.updateFailed', { why: error.message }));
  });
});
