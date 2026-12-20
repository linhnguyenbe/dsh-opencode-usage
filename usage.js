/**
 * Configuration, response validation, and the outbound OpenCode Go usage
 * request. This module is deliberately independent of the DSH host so it can
 * be exercised directly.
 */

/** OpenCode's documented Go usage endpoint. */
export const USAGE_ENDPOINT = 'https://opencode.ai/inference/go/v1/usage'

/** Canonical order of the three Go limits, also used for rendering. */
export const PERIOD_KEYS = Object.freeze(['rolling', 'weekly', 'monthly'])

/** Go plans the details badge can display. */
export const PLAN_KEYS = Object.freeze(['go', 'go-plus', 'go-teams'])

/** Badge plan shown when the configuration does not select one. */
export const DEFAULT_PLAN = 'go'

/** Ways the status text can choose compact or detailed presentation. */
export const COMPACT_MODE_KEYS = Object.freeze(['dsh', 'on', 'off'])

/** Follow DSH's Performance & usage setting unless configured otherwise. */
export const DEFAULT_COMPACT_MODE = 'dsh'

/** Credential reference shared with DSH's OpenCode Go provider configuration. */
export const DEFAULT_CREDENTIAL_REF = 'OPENCODE_API_KEY'

/** Decimal places shown for estimated Session cost unless configured otherwise. */
export const DEFAULT_COST_PRECISION = 2

/** Inclusive range accepted for editable cost precision. */
export const MIN_COST_PRECISION = 0
export const MAX_COST_PRECISION = 6

/** How often a mounted stats reading refreshes. */
export const REFRESH_INTERVAL_MS = 60_000

/** The Host answers repeated mounts from this short-lived cache. */
export const CACHE_TTL_MS = 30_000

/** An upstream usage request that takes longer than this is reported as a timeout. */
export const REQUEST_TIMEOUT_MS = 12_000

const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
const CONFIG_KEYS = new Set(['showSessionCost', 'costPrecision', 'periods', 'plan', 'compactMode', 'credentialRef'])

function configError(message) {
  return new Error(`opencode-usage: ${message}`)
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Validate a list of usage windows shown in the compact status text, returning
 * the unique entries in canonical order. An empty list is valid when Session
 * cost is enabled; normalizeConfig enforces that at least one reading is shown.
 * @param {unknown} raw - configured window names.
 * @returns {string[]} canonical selection.
 */
export function normalizePeriods(raw) {
  if (!Array.isArray(raw)) {
    throw configError('config.periods must be a list containing rolling, weekly, and/or monthly')
  }
  const selected = new Set()
  for (const period of raw) {
    if (typeof period !== 'string' || !PERIOD_KEYS.includes(period)) {
      throw configError(`config.periods contains an unknown window ${JSON.stringify(period)}; expected rolling, weekly, or monthly`)
    }
    if (selected.has(period)) {
      throw configError(`config.periods repeats ${JSON.stringify(period)}`)
    }
    selected.add(period)
  }
  return PERIOD_KEYS.filter(period => selected.has(period))
}

/**
 * Validate the row configuration and apply defaults for omitted fields.
 * @param {unknown} raw - Loader row config.
 * @returns {{ showSessionCost: boolean, costPrecision: number, periods: string[], plan: string, compactMode: string, credentialRef: string }} normalized configuration.
 */
export function normalizeConfig(raw) {
  const input = raw === undefined || raw === null ? {} : raw
  if (!isRecord(input)) throw configError('config must be a mapping')
  for (const key of Object.keys(input)) {
    if (!CONFIG_KEYS.has(key)) {
      throw configError(`unknown config field ${JSON.stringify(key)}; expected showSessionCost, costPrecision, periods, plan, compactMode, and/or credentialRef`)
    }
  }
  const showSessionCost = input.showSessionCost === undefined ? true : input.showSessionCost
  if (typeof showSessionCost !== 'boolean') {
    throw configError('config.showSessionCost must be true or false')
  }
  const plan = input.plan === undefined ? DEFAULT_PLAN : input.plan
  if (typeof plan !== 'string' || !PLAN_KEYS.includes(plan)) {
    throw configError(`config.plan must be one of ${PLAN_KEYS.join(', ')}`)
  }
  const compactMode = input.compactMode === undefined ? DEFAULT_COMPACT_MODE : input.compactMode
  if (typeof compactMode !== 'string' || !COMPACT_MODE_KEYS.includes(compactMode)) {
    throw configError(`config.compactMode must be one of ${COMPACT_MODE_KEYS.join(', ')}`)
  }
  const periods = input.periods === undefined ? [...PERIOD_KEYS] : normalizePeriods(input.periods)
  if (!showSessionCost && periods.length === 0) {
    throw configError('config must enable showSessionCost or at least one of rolling, weekly, or monthly')
  }
  const costPrecision = input.costPrecision === undefined ? DEFAULT_COST_PRECISION : input.costPrecision
  if (!Number.isInteger(costPrecision) || costPrecision < MIN_COST_PRECISION || costPrecision > MAX_COST_PRECISION) {
    throw configError(`config.costPrecision must be an integer from ${MIN_COST_PRECISION} through ${MAX_COST_PRECISION}`)
  }
  const credentialRef = input.credentialRef === undefined ? DEFAULT_CREDENTIAL_REF : input.credentialRef
  if (typeof credentialRef !== 'string' || !CREDENTIAL_REF_PATTERN.test(credentialRef)) {
    throw configError('config.credentialRef must be an environment-variable name such as OPENCODE_API_KEY')
  }
  return { showSessionCost, costPrecision, periods, plan, compactMode, credentialRef }
}

/**
 * Validate and normalize the documented usage response.
 * @param {unknown} payload - parsed JSON body.
 * @returns {{ rolling: object, weekly: object, monthly: object }} one meter per limit.
 */
export function parseUsagePayload(payload) {
  if (!isRecord(payload) || !isRecord(payload.usage)) {
    throw new Error('Response has no usage object')
  }
  const usage = {}
  for (const key of PERIOD_KEYS) {
    const meter = payload.usage[key]
    if (!isRecord(meter)) throw new Error(`Response is missing the ${key} meter`)
    if (typeof meter.status !== 'string' || meter.status.length === 0) {
      throw new Error(`Response has an invalid ${key} status`)
    }
    if (typeof meter.percent !== 'number' || !Number.isFinite(meter.percent) || meter.percent < 0 || meter.percent > 100) {
      throw new Error(`Response has an invalid ${key} percent`)
    }
    if (typeof meter.resetsAt !== 'string' || !Number.isFinite(Date.parse(meter.resetsAt))) {
      throw new Error(`Response has an invalid ${key} resetsAt`)
    }
    usage[key] = {
      status: meter.status,
      percent: meter.percent,
      resetsAt: new Date(meter.resetsAt).toISOString(),
    }
  }
  return usage
}

function failure(code, status) {
  return {
    ok: false,
    error: {
      code,
      ...(status === undefined ? {} : { status }),
    },
  }
}

/**
 * Ask OpenCode for the three usage meters. Never throws for an upstream failure;
 * only a stable error code (and HTTP status when available) crosses to the stats
 * reading. Upstream error bodies and transport exception text are never returned.
 * @param {{ token: string | undefined, fetchImpl?: typeof fetch, endpoint?: string, timeoutMs?: number }} options - credential value and optional transport overrides.
 * @returns {Promise<{ ok: true, usage: object } | { ok: false, error: { code: string, status?: number } }>} normalized result.
 */
export async function fetchOpenCodeUsage({
  token,
  fetchImpl = globalThis.fetch,
  endpoint = USAGE_ENDPOINT,
  timeoutMs = REQUEST_TIMEOUT_MS,
}) {
  if (typeof token !== 'string' || token.trim() === '') {
    return failure('missing_credentials')
  }
  const apiKey = token.trim()
  if (/[\r\n\u0000]/.test(apiKey)) {
    return failure('invalid_credentials')
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let response
  let text
  try {
    response = await fetchImpl(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'User-Agent': 'dsh-opencode-usage/1.0',
      },
      cache: 'no-store',
      signal: controller.signal,
    })
    text = await response.text()
  } catch {
    if (controller.signal.aborted) {
      return failure('timeout')
    }
    return failure('network')
  } finally {
    clearTimeout(timer)
  }

  const status = typeof response.status === 'number' ? response.status : undefined
  if (response.ok) {
    try {
      return { ok: true, usage: parseUsagePayload(JSON.parse(text)) }
    } catch {
      return failure('invalid_response', status)
    }
  }
  if (response.status === 401) {
    return failure('unauthorized', 401)
  }
  if (response.status === 403) {
    return failure('forbidden', 403)
  }
  if (response.status === 429) {
    return failure('rate_limited', 429)
  }
  if (response.status >= 500) {
    return failure('server_error', status)
  }
  return failure('http_error', status)
}
