import { describe, expect, it } from 'vitest';
import { checkForUpdate } from './update.js';

const current = { builtAt: '2026-12-30T12:00:00.000Z', commit: 'abc1234' };
const respond = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });

describe('checkForUpdate', () => {
  it('reports the latest version when the build matches', async () => {
    expect(await checkForUpdate('/', current, respond(current))).toEqual({ kind: 'latest' });
  });

  it('reports a newer build', async () => {
    const remote = { builtAt: '2026-12-31T08:00:00.000Z', commit: 'def5678' };
    expect(await checkForUpdate('/', current, respond(remote))).toEqual({ kind: 'available', remote });
  });

  it('asks without the cache at the base path', async () => {
    let asked: [string, RequestInit | undefined] | undefined;
    await checkForUpdate('/trips/', current, async (input, init) => {
      asked = [input, init];
      return new Response(JSON.stringify(current));
    });
    expect(asked).toEqual(['/trips/version.json', { cache: 'no-store' }]);
  });

  it('treats a network failure, an error status or a broken file as unreachable', async () => {
    const fail = async () => {
      throw new TypeError('Failed to fetch');
    };
    expect(await checkForUpdate('/', current, fail)).toEqual({ kind: 'unreachable' });
    expect(await checkForUpdate('/', current, respond(current, 503))).toEqual({ kind: 'unreachable' });
    expect(await checkForUpdate('/', current, respond({ builtAt: 7 }))).toEqual({ kind: 'unreachable' });
  });
});
