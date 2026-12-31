// Read-only: how the public buyer directories show our two miners. One small answer, kept 15 minutes for all visitors together.
// Only public GET addresses, no keys, no offers requested, nothing registered.
const ID = { a6: '5GCFVPcdhZEnwikDG43idau8tE8zDZUz7RD61Re6AqWUPczb', g4: '5GgLDa6vepdYv7hePYdMhpyZtXoHC6Jb8uTdM9zGm88HzMM8' };
const FRCR = 'https://19de86g6ehfgldkkda4064igi4.ingress.cpu.dal.aes.akash.pub';
const get = async (u, ok404) => {
  const r = await fetch(u, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json' } });
  if (r.status === 404 && ok404) return null;
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
};
const T = v => { const t = typeof v === 'number' ? v : Date.parse(v); return isFinite(t) ? t : null; };
const S = v => (typeof v === 'string' ? v.slice(0, 80) : null), N = v => (typeof v === 'number' && isFinite(v) ? v : null);

export default async () => {
  const out = { at: Date.now(), a6: {}, g4: {} }, G = ['a6', 'g4'];
  // a source that does not answer stays "unknown"; it never counts as "not listed"
  const put = (k, p) => p.then(v => { for (const g of G) out[g][k] = v[g]; }).catch(() => { for (const g of G) out[g][k] ??= { q: 0 }; });
  const each = (k, f) => Promise.all(G.map(g => f(ID[g]).then(v => { out[g][k] = v; }).catch(() => { out[g][k] = { q: 0 }; })));
  await Promise.all([
    put('hayes', get('https://hayesfloptribe.com/api/miners?all=1').then(j => {
      const L = Array.isArray(j) ? j : j.miners || j.data || Object.values(j).find(Array.isArray);
      if (!L?.length) throw new Error('empty');
      return Object.fromEntries(G.map(g => { const m = L.find(x => x.miner === ID[g]);
        return [g, m ? { q: 1, f: 1, name: S(m.operator), model: S(m.model), gpu: S(m.gpu), slots: N(m.maxConcurrentSessions), turns: N(m.maxTurns), ready: !!m.ready, why: S(m.statusReason), ms: N(m.latencyMs), ok: T(m.lastOkAt) } : { q: 1, f: 0 }]; }));
    })),
    put('tensor', get('https://flop.tensornet.app/api/miners?all=1').then(j => {
      const L = j.data || j.miners; if (!L?.length) throw new Error('empty');
      return Object.fromEntries(G.map(g => { const m = L.find(x => x.miner === ID[g]); return [g, m ? { q: 1, f: 1, model: S(m.model), ready: !!m.ready } : { q: 1, f: 0, n: L.length }]; }));
    })),
    each('mesh', async id => {
      const j = await get('https://flopmesh.com/api/miner-status?miner=' + id), m = j.miners?.find(x => x.miner === id);
      if (!j.ok) throw new Error('not ok');
      if (!m) return { q: 1, f: 0 };
      const p = m.liveEndpointProbe || {};
      return { q: 1, f: m.statusFlags?.listedInDirectory ? 1 : 0, name: S(m.operator), model: S(m.model), slots: N(m.onChain?.capacity?.maxSlots), free: N(m.onChain?.capacity?.freeSlots), turns: N(m.offerTerms?.maxTurns), reach: !!p.ok, ready: !!p.ready, ms: N(p.latencyMs), why: S(p.error || p.blocker), full: !!m.statusFlags?.busyAtFullCapacity, ok: T(j.checkedAt) };
    }),
    each('frcr', async id => {
      const m = await get(FRCR + '/v1/directory/miners/' + id, true);
      return m ? { q: 1, f: 1, model: S(m.model), old: !!m.stale_ad, ad: T(m.ad_issued_at), ready: !!m.ok, ok: T(m.last_ok) } : { q: 1, f: 0 };
    }),
    each('gate', async id => { const m = await get(FRCR + '/v1/miners/' + id + '/visibility'); return { q: 1, f: m.visible_in_gateway ? 1 : 0, model: S(m.gateway_quotes?.[0]?.model) }; }),
    each('box', async id => {
      const j = await get('https://mailbox.testnet.flop.network/api/session-offers?miner=' + id), L = (j.data || []).filter(o => o.offer?.miner === id);
      return { q: 1, f: L.length, turns: L.length ? Number(L[0].offer.maxTurns) : null, exp: L.length ? Math.max(...L.map(o => Number(o.offer.expiry))) : null, ok: L.length ? Math.max(...L.map(o => o.publishedAt || 0)) : null };
    }),
  ]);
  const got = G.some(g => Object.values(out[g]).some(v => v.q));
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60',
    'netlify-cdn-cache-control': got ? 'public, durable, max-age=900, stale-while-revalidate=1800' : 'public, max-age=60' } });
};
export const config = { path: '/api/directories' };
