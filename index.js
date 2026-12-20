/**
 * Host half of OpenCode usage. Keeps the API credential in the Host process,
 * fetches OpenCode's documented Go usage meters, and serves sanitized snapshots
 * and plugin settings to its own authenticated Client half.
 */

import {
  CACHE_TTL_MS,
  REFRESH_INTERVAL_MS,
  fetchOpenCodeUsage,
  normalizeConfig,
  normalizePeriods,
} from './usage.js'
import {
  PRICING_TTL_MS,
  estimateSessionTreeCost,
  fetchGoPricing,
} from './cost.js'

const CHANNEL = '/opencode-usage'

/** RPC channels require the Host connection and WebServer services. */
export const inject = ['connection', 'webServer']

function rpcOk(value) {
  return { ok: true, value }
}

function rpcFailure(code, message) {
  return { ok: false, error: { code, message, details: {} } }
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * Resolve the configured credential reference against DSH's credential store.
 * The ambient environment is consulted only when no store is mounted.
 */
async function resolveCredential(ctx, ref) {
  const credentials = ctx.get('credentials')
  if (credentials !== undefined && typeof credentials.resolve === 'function') {
    const hit = await credentials.resolve(ref)
    return typeof hit?.value === 'string' ? hit.value : undefined
  }
  const ambient = typeof process === 'undefined' ? undefined : process.env?.[ref]
  return typeof ambient === 'string' ? ambient : undefined
}

/**
 * Register the Host RPC handler, cached readings, and settings operations.
 * @param {object} ctx - Cordis Host context.
 * @param {unknown} rawConfig - this bundle row's configuration.
 */
export function apply(ctx, rawConfig) {
  const config = normalizeConfig(rawConfig)
  let cached
  let pending
  let priceCache
  let pricePending

  const snapshot = state => ({
    showSessionCost: config.showSessionCost,
    costPrecision: config.costPrecision,
    periods: [...config.periods],
    plan: config.plan,
    compactMode: config.compactMode,
    refreshMs: REFRESH_INTERVAL_MS,
    credentialRef: config.credentialRef,
    usage: state?.usage ?? null,
    fetchedAt: state?.fetchedAt ?? null,
    error: state?.error ?? null,
  })

  async function refresh() {
    if (pending !== undefined) return pending
    pending = (async () => {
      let token
      try {
        token = await resolveCredential(ctx, config.credentialRef)
      } catch {
        cached = {
          at: Date.now(),
          error: { code: 'credential_error' },
        }
        return cached
      }
      if (typeof token !== 'string' || token.trim() === '') {
        cached = { at: Date.now(), error: { code: 'missing_credentials' } }
        return cached
      }
      const result = await fetchOpenCodeUsage({ token })
      // Drop the local reference as soon as the request settles.
      token = undefined
      const now = Date.now()
      cached = result.ok
        ? { at: now, fetchedAt: now, usage: result.usage, error: null }
        : { at: now, error: result.error }
      return cached
    })().finally(() => { pending = undefined })
    return pending
  }

  async function readUsage(force) {
    if (!force && cached !== undefined && Date.now() - cached.at < CACHE_TTL_MS) {
      return snapshot(cached)
    }
    return snapshot(await refresh())
  }

  function readSettings() {
    return {
      showSessionCost: config.showSessionCost,
      costPrecision: config.costPrecision,
      periods: [...config.periods],
      plan: config.plan,
      compactMode: config.compactMode,
      refreshMs: REFRESH_INTERVAL_MS,
      credentialRef: config.credentialRef,
    }
  }

  async function saveSettings(payload) {
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)
      || Object.keys(payload).some(key => !['showSessionCost', 'costPrecision', 'periods', 'plan', 'compactMode'].includes(key))) {
      return rpcFailure('bad_request', 'saveSettings expects { showSessionCost?: boolean, costPrecision?: integer, periods: [...], plan?: string, compactMode?: string }.')
    }
    let next
    try {
      if (payload.showSessionCost !== undefined && typeof payload.showSessionCost !== 'boolean') {
        throw new TypeError('showSessionCost must be true or false')
      }
      next = normalizeConfig({
        ...config,
        showSessionCost: payload.showSessionCost === undefined ? config.showSessionCost : payload.showSessionCost,
        costPrecision: payload.costPrecision === undefined ? config.costPrecision : payload.costPrecision,
        periods: normalizePeriods(payload.periods),
        plan: payload.plan === undefined ? config.plan : payload.plan,
        compactMode: payload.compactMode === undefined ? config.compactMode : payload.compactMode,
      })
    } catch (error) {
      return rpcFailure('bad_request', errorMessage(error))
    }
    const entry = ctx.fiber?.entry
    const editor = ctx.get('configEditor')
    if (entry === undefined || editor === undefined || typeof editor.edit !== 'function') {
      return rpcFailure('unavailable', 'This profile cannot save plugin settings.')
    }
    try {
      await editor.edit(entry, current => ({
        ...current,
        showSessionCost: next.showSessionCost,
        costPrecision: next.costPrecision,
        periods: next.periods,
        plan: next.plan,
        compactMode: next.compactMode,
      }))
    } catch (error) {
      return rpcFailure('save_failed', errorMessage(error))
    }
    return rpcOk({
      ...readSettings(),
      showSessionCost: next.showSessionCost,
      costPrecision: next.costPrecision,
      periods: next.periods,
      plan: next.plan,
      compactMode: next.compactMode,
    })
  }

  async function readPricing(force) {
    if (!force && priceCache !== undefined && Date.now() - priceCache.at < PRICING_TTL_MS) {
      return { ok: true, prices: priceCache.prices }
    }
    if (pricePending !== undefined) return pricePending
    pricePending = (async () => {
      let token
      try {
        token = await resolveCredential(ctx, config.credentialRef)
      } catch {
        return { ok: false, error: { code: 'credential_error' } }
      }
      if (typeof token !== 'string' || token.trim() === '') {
        return { ok: false, error: { code: 'missing_credentials' } }
      }
      const result = await fetchGoPricing({ token })
      token = undefined
      if (result.ok) {
        priceCache = { at: Date.now(), prices: result.prices }
        return result
      }
      // A failed refresh does not invalidate prices already read in this Host lifetime.
      return priceCache === undefined ? result : { ok: true, prices: priceCache.prices }
    })().finally(() => { pricePending = undefined })
    return pricePending
  }

  function unavailableCost(reason, now = Date.now()) {
    return {
      status: 'unavailable',
      reason,
      currency: 'USD',
      estimated: true,
      amountUsd: null,
      calls: 0,
      sessionCount: 0,
      fetchedAt: now,
    }
  }

  async function loadSessionLog(sessionId) {
    let live
    try {
      const sessions = ctx.get('sessions')
      live = typeof sessions?.get === 'function' ? sessions.get(sessionId) : undefined
    } catch {
      live = undefined
    }
    if (live !== undefined) {
      try {
        const events = typeof live.snapshotEvents === 'function'
          ? live.snapshotEvents()
          : typeof live.ownEvents === 'function' ? live.ownEvents() : undefined
        if (events !== undefined) {
          return {
            events,
            inheritedEventCount: typeof live.inheritedEventCount === 'number' ? live.inheritedEventCount : 0,
          }
        }
      } catch {
        // Fall through to the durable log reader below.
      }
    }
    try {
      const query = ctx.get('sessionQuery')
      if (typeof query?.readSession !== 'function') return undefined
      const snapshot = await query.readSession(sessionId)
      if (snapshot?.events === null || snapshot?.events === undefined || typeof snapshot.events[Symbol.iterator] !== 'function') {
        return undefined
      }
      return {
        events: snapshot.events,
        inheritedEventCount: typeof snapshot.inheritedEventCount === 'number' ? snapshot.inheritedEventCount : 0,
      }
    } catch {
      return undefined
    }
  }

  async function readSessionCost(sessionId, force) {
    const root = await loadSessionLog(sessionId)
    if (root === undefined) return unavailableCost('session_unavailable')
    const sessions = [root]
    let subagents
    try {
      subagents = ctx.get('subagents')
    } catch {
      subagents = undefined
    }
    if (typeof subagents?.listDescendants === 'function') {
      let descendants
      try {
        descendants = await subagents.listDescendants(sessionId)
      } catch {
        return unavailableCost('subagent_unavailable')
      }
      if (descendants === null || descendants === undefined || typeof descendants[Symbol.iterator] !== 'function') {
        return unavailableCost('subagent_unavailable')
      }
      const seen = new Set([sessionId])
      for (const entry of descendants) {
        if (entry?.kind === 'diagnostic') return unavailableCost('subagent_unavailable')
        if (entry?.kind !== 'child' || typeof entry.id !== 'string' || seen.has(entry.id)) continue
        // External provider children have no DSH usage log to price.
        if (entry.mode === 'external') continue
        seen.add(entry.id)
        const log = await loadSessionLog(entry.id)
        if (log === undefined) return unavailableCost('subagent_unavailable')
        sessions.push(log)
      }
    }
    const pricing = await readPricing(force)
    if (!pricing.ok) return unavailableCost(pricing.error?.code || 'pricing_unavailable')
    return { ...estimateSessionTreeCost(sessions, pricing.prices), fetchedAt: Date.now() }
  }

  async function handle(endpoint, payload, _signal, peer) {
    if (peer?.principal?.kind !== 'owner') {
      return rpcFailure('forbidden', 'Only the local owner can read OpenCode usage.')
    }
    try {
      switch (endpoint) {
        case 'snapshot': {
          if (payload !== null && payload !== undefined
            && (typeof payload !== 'object' || Array.isArray(payload)
              || Object.keys(payload).some(key => key !== 'force')
              || (payload.force !== undefined && typeof payload.force !== 'boolean'))) {
            return rpcFailure('bad_request', 'snapshot expects { force?: boolean }.')
          }
          return rpcOk(await readUsage(payload?.force === true))
        }
        case 'getSettings':
          return rpcOk(readSettings())
        case 'saveSettings':
          return await saveSettings(payload)
        case 'sessionCost': {
          if (payload === null || typeof payload !== 'object' || Array.isArray(payload)
            || typeof payload.sessionId !== 'string' || payload.sessionId === '' || payload.sessionId.length > 512
            || Object.keys(payload).some(key => key !== 'sessionId' && key !== 'refresh')
            || (payload.refresh !== undefined && typeof payload.refresh !== 'boolean')) {
            return rpcFailure('bad_request', 'sessionCost expects { sessionId: string, refresh?: boolean }.')
          }
          return rpcOk(await readSessionCost(payload.sessionId, payload.refresh === true))
        }
        default:
          return rpcFailure('not_found', `Unknown OpenCode usage endpoint ${JSON.stringify(endpoint)}.`)
      }
    } catch {
      return rpcFailure('internal', 'OpenCode usage could not be read.')
    }
  }

  ctx.effect(() => ctx.connection.rpc.handle(CHANNEL, handle), 'opencode-usage: RPC channel')
}
