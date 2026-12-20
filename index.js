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

const CHANNEL = '/opencode-usage'

/** RPC channels require the Host connection service. */
export const inject = ['connection']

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

  const snapshot = state => ({
    periods: [...config.periods],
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
      periods: [...config.periods],
      refreshMs: REFRESH_INTERVAL_MS,
      credentialRef: config.credentialRef,
    }
  }

  async function saveSettings(payload) {
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)
      || Object.keys(payload).some(key => key !== 'periods')) {
      return rpcFailure('bad_request', 'saveSettings expects { periods: [...] }.')
    }
    let periods
    try {
      periods = normalizePeriods(payload.periods)
    } catch (error) {
      return rpcFailure('bad_request', errorMessage(error))
    }
    const entry = ctx.fiber?.entry
    const editor = ctx.get('configEditor')
    if (entry === undefined || editor === undefined || typeof editor.edit !== 'function') {
      return rpcFailure('unavailable', 'This profile cannot save plugin settings.')
    }
    try {
      await editor.edit(entry, current => ({ ...current, periods }))
    } catch (error) {
      return rpcFailure('save_failed', errorMessage(error))
    }
    return rpcOk({ ...readSettings(), periods })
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
        default:
          return rpcFailure('not_found', `Unknown OpenCode usage endpoint ${JSON.stringify(endpoint)}.`)
      }
    } catch {
      return rpcFailure('internal', 'OpenCode usage could not be read.')
    }
  }

  ctx.effect(() => ctx.connection.rpc.handle(CHANNEL, handle), 'opencode-usage: RPC channel')
}
