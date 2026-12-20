/**
 * Best-effort session cost estimation for conversations that call OpenCode Go.
 *
 * DSH records exact provider token counts per finalized model call, but does
 * not persist a billed amount. This module prices those counts with the public
 * OpenCode Go model catalog on the Host. It is an estimate: cache-write tiers
 * are not present in the DSH usage record, so the shortest listed tier is used.
 */

import { REQUEST_TIMEOUT_MS } from './usage.js'

/** Public OpenCode Go catalog. Its `cost.text` fields are USD per million tokens. */
export const GO_MODELS_ENDPOINT = 'https://opencode.ai/inference/go/v1/models'

/** Catalog prices and time multipliers change infrequently; keep successful reads for six hours. */
export const PRICING_TTL_MS = 6 * 60 * 60 * 1000

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function rate(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined
}

function cacheWriteRate(value) {
  const direct = rate(value)
  if (direct !== undefined) return direct
  if (!isRecord(value)) return undefined
  const choices = Object.values(value).map(rate).filter(choice => choice !== undefined)
  return choices.length === 0 ? undefined : Math.min(...choices)
}

function normalizeCache(raw) {
  if (!isRecord(raw)) return {}
  return {
    read: rate(raw.read),
    write: cacheWriteRate(raw.write),
  }
}

function normalizePrice(raw, withCache) {
  if (!isRecord(raw)) return undefined
  const price = rate(raw.price)
  if (price === undefined) return undefined
  const overrides = []
  if (Array.isArray(raw.overrides)) {
    for (const item of raw.overrides) {
      if (!isRecord(item) || !isRecord(item.when)) continue
      const overridePrice = rate(item.price)
      if (overridePrice === undefined) continue
      overrides.push({
        when: item.when,
        price: overridePrice,
        ...(withCache ? { cache: normalizeCache(item.cache) } : {}),
      })
    }
  }
  return {
    price,
    ...(withCache ? { cache: { read: normalizeCache(raw.cache).read ?? 0, write: normalizeCache(raw.cache).write } } : {}),
    overrides,
  }
}

function multiplierFactor(raw) {
  const direct = rate(raw)
  if (direct !== undefined) return direct
  if (isRecord(raw)) return rate(raw.text)
  return undefined
}

function normalizeModel(raw) {
  if (!isRecord(raw) || typeof raw.id !== 'string' || raw.id === '' || !isRecord(raw.cost)) return undefined
  const text = raw.cost.text
  if (!isRecord(text)) return undefined
  const input = normalizePrice(text.input, true)
  const output = normalizePrice(text.output, false)
  if (input === undefined || output === undefined) return undefined
  const rawMultipliers = Array.isArray(raw.cost.multipliers)
    ? raw.cost.multipliers
    : Array.isArray(text.multipliers) ? text.multipliers : []
  const multipliers = []
  for (const item of rawMultipliers) {
    if (!isRecord(item) || !isRecord(item.when)) continue
    const factor = multiplierFactor(item.factor)
    if (factor !== undefined) multipliers.push({ when: item.when, factor })
  }
  return { id: raw.id, input, output, multipliers }
}

/**
 * Keep the pricing fields needed for estimation from a Go model catalog response.
 * @param {unknown} payload - parsed `/inference/go/v1/models` JSON.
 * @returns {Map<string, object>} normalized prices keyed by model id.
 */
export function parseGoPricing(payload) {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error('Model catalog has no data list')
  }
  const prices = new Map()
  for (const raw of payload.data) {
    const model = normalizeModel(raw)
    if (model !== undefined) prices.set(model.id, model)
  }
  if (prices.size === 0) throw new Error('Model catalog has no text pricing')
  return prices
}

function parseUtcMinutes(value) {
  if (typeof value !== 'string') return undefined
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (match === null) return undefined
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 24 || minutes > 59 || (hours === 24 && minutes !== 0)) return undefined
  return hours * 60 + minutes
}

function compareNumeric(actual, condition) {
  if (typeof condition === 'number') return actual === condition
  if (!isRecord(condition)) return false
  for (const [operator, expected] of Object.entries(condition)) {
    if (typeof expected !== 'number') return false
    switch (operator) {
      case 'gt': if (!(actual > expected)) return false; break
      case 'gte': if (!(actual >= expected)) return false; break
      case 'lt': if (!(actual < expected)) return false; break
      case 'lte': if (!(actual <= expected)) return false; break
      case 'eq': if (!(actual === expected)) return false; break
      case 'ne': if (!(actual !== expected)) return false; break
      default: return false
    }
  }
  return true
}

function compareText(actual, condition, mapValue) {
  if (typeof condition === 'string') return actual === condition
  if (!isRecord(condition)) return false
  for (const [operator, expected] of Object.entries(condition)) {
    if (operator === 'in' || operator === 'not_in') {
      if (!Array.isArray(expected) || expected.some(item => typeof item !== 'string')) return false
      const included = expected.includes(actual)
      if (operator === 'in' ? !included : included) return false
      continue
    }
    if (operator === 'eq' || operator === 'ne') {
      if (typeof expected !== 'string') return false
      if (operator === 'eq' ? actual !== expected : actual === expected) return false
      continue
    }
    if (mapValue !== undefined) {
      const left = typeof actual === 'number' ? actual : mapValue(actual)
      const right = mapValue(expected)
      if (left === undefined || right === undefined || !compareNumeric(left, { [operator]: right })) return false
      continue
    }
    return false
  }
  return true
}

function matchesWhen(condition, context) {
  if (!isRecord(condition)) return false
  for (const [key, expected] of Object.entries(condition)) {
    switch (key) {
      case 'context':
        if (!compareNumeric(context.contextTokens, expected)) return false
        break
      case 'utc_days':
        if (!compareText(context.weekday, expected)) return false
        break
      case 'utc_hours':
        if (!compareText(context.minuteOfDay, expected, parseUtcMinutes)) return false
        break
      case 'any':
        if (!Array.isArray(expected) || !expected.some(item => matchesWhen(item, context))) return false
        break
      case 'all':
        if (!Array.isArray(expected) || !expected.every(item => matchesWhen(item, context))) return false
        break
      default:
        // Unknown conditions (for example console-only service tiers) are not assumed to match.
        return false
    }
  }
  return true
}

function priceCall(pricing, usage, time) {
  if (!isRecord(usage)) return undefined
  const inputTokens = rate(usage.inputTokens)
  const outputTokens = rate(usage.outputTokens)
  const cacheReadTokens = rate(usage.cacheReadTokens ?? 0)
  const cacheWriteTokens = rate(usage.cacheWriteTokens ?? 0)
  if (inputTokens === undefined || outputTokens === undefined || cacheReadTokens === undefined || cacheWriteTokens === undefined) {
    return undefined
  }
  const at = new Date(typeof time === 'number' && Number.isFinite(time) ? time : Date.now())
  const context = {
    contextTokens: inputTokens + cacheReadTokens + cacheWriteTokens,
    weekday: WEEKDAYS[at.getUTCDay()],
    minuteOfDay: at.getUTCHours() * 60 + at.getUTCMinutes() + at.getUTCSeconds() / 60,
  }

  let inputPrice = pricing.input.price
  let cacheReadPrice = pricing.input.cache.read
  let cacheWritePrice = pricing.input.cache.write
  for (const override of pricing.input.overrides) {
    if (!matchesWhen(override.when, context)) continue
    inputPrice = override.price
    if (override.cache.read !== undefined) cacheReadPrice = override.cache.read
    if (override.cache.write !== undefined) cacheWritePrice = override.cache.write
    break
  }
  if (cacheWriteTokens > 0 && cacheWritePrice === undefined) return undefined

  let outputPrice = pricing.output.price
  for (const override of pricing.output.overrides) {
    if (!matchesWhen(override.when, context)) continue
    outputPrice = override.price
    break
  }

  let factor = 1
  for (const multiplier of pricing.multipliers) {
    if (matchesWhen(multiplier.when, context)) factor *= multiplier.factor
  }

  const microDollars = inputTokens * inputPrice
    + outputTokens * outputPrice
    + cacheReadTokens * cacheReadPrice
    + cacheWriteTokens * (cacheWritePrice ?? 0)
  return (microDollars * factor) / 1_000_000
}

function unavailable(reason, calls) {
  return {
    status: 'unavailable',
    reason,
    currency: 'USD',
    estimated: true,
    amountUsd: null,
    calls,
  }
}

function summarizeSession(events, prices, inheritedEventCount) {
  if (events === null || events === undefined || typeof events[Symbol.iterator] !== 'function') {
    return { invalid: true, total: 0, calls: 0, unsupported: false }
  }
  // Forked sessions begin with a copy of their parent's history. Those calls
  // were already billed to the parent and are not this session's own spend.
  const inherited = Number.isFinite(inheritedEventCount) && inheritedEventCount > 0 ? Math.floor(inheritedEventCount) : 0
  let total = 0
  let calls = 0
  let unsupported = false
  let index = 0
  for (const event of events) {
    if (index++ < inherited) continue
    if (event?.type !== 'assistant/message') continue
    const data = event.data
    const usage = data?.usage
    if (!isRecord(usage)) continue
    calls += 1
    const source = data?.message?.source
    const pricing = source?.kind === 'model' && source.provider === 'opencode-go' && typeof source.model === 'string'
      ? prices?.get(source.model)
      : undefined
    const cost = pricing === undefined ? undefined : priceCall(pricing, usage, event.time)
    if (cost === undefined) {
      unsupported = true
      continue
    }
    total += cost
  }
  return { invalid: false, total, calls, unsupported }
}

/**
 * Price the finalized assistant calls in one DSH session log.
 * @param {Iterable<object>} events - session events.
 * @param {Map<string, object>} prices - normalized Go pricing.
 * @param {number} inheritedEventCount - leading events copied from a parent session, excluded from this session's cost.
 * @returns {{ status: 'ok', amountUsd: number, currency: 'USD', estimated: true, calls: number } | { status: 'unavailable', reason: string, currency: 'USD', estimated: true, amountUsd: null, calls: number }} estimate.
 */
export function estimateSessionCost(events, prices, inheritedEventCount = 0) {
  const { invalid, total, calls, unsupported } = summarizeSession(events, prices, inheritedEventCount)
  if (invalid) return unavailable('session_unavailable', 0)
  if (unsupported) return unavailable('unsupported_models', calls)
  return {
    status: 'ok',
    amountUsd: Math.round(total * 1_000_000) / 1_000_000,
    currency: 'USD',
    estimated: true,
    calls,
  }
}

/**
 * Price a session together with its local subagent descendants. Each supplied
 * session is counted once; inherited history prefixes are excluded.
 * @param {Iterable<{ events: Iterable<object>, inheritedEventCount?: number }>} sessions - root first, then each descendant exactly once.
 * @param {Map<string, object>} prices - normalized Go pricing.
 * @returns {{ status: 'ok', amountUsd: number, currency: 'USD', estimated: true, calls: number, sessionCount: number } | { status: 'unavailable', reason: string, currency: 'USD', estimated: true, amountUsd: null, calls: number, sessionCount: number }} combined estimate.
 */
export function estimateSessionTreeCost(sessions, prices) {
  if (sessions === null || sessions === undefined || typeof sessions[Symbol.iterator] !== 'function') {
    return { ...unavailable('session_unavailable', 0), sessionCount: 0 }
  }
  let total = 0
  let calls = 0
  let sessionCount = 0
  let unsupported = false
  for (const session of sessions) {
    const summarized = summarizeSession(session?.events, prices, session?.inheritedEventCount)
    if (summarized.invalid) {
      return { ...unavailable('session_unavailable', calls), sessionCount }
    }
    sessionCount += 1
    total += summarized.total
    calls += summarized.calls
    unsupported ||= summarized.unsupported
  }
  if (unsupported) return { ...unavailable('unsupported_models', calls), sessionCount }
  return {
    status: 'ok',
    amountUsd: Math.round(total * 1_000_000) / 1_000_000,
    currency: 'USD',
    estimated: true,
    calls,
    sessionCount,
  }
}

function failure(code, status) {
  return { ok: false, error: { code, ...(status === undefined ? {} : { status }) } }
}

/**
 * Read OpenCode Go's public list-price metadata for text models.
 * Only stable error codes cross back to the Host snapshot.
 * @param {{ token: string | undefined, fetchImpl?: typeof fetch, endpoint?: string, timeoutMs?: number }} options - credential and transport overrides.
 * @returns {Promise<{ ok: true, prices: Map<string, object> } | { ok: false, error: { code: string, status?: number } }>} normalized catalog.
 */
export async function fetchGoPricing({
  token,
  fetchImpl = globalThis.fetch,
  endpoint = GO_MODELS_ENDPOINT,
  timeoutMs = REQUEST_TIMEOUT_MS,
}) {
  if (typeof token !== 'string' || token.trim() === '') return failure('missing_credentials')
  const apiKey = token.trim()
  if (/[\r\n\u0000]/.test(apiKey)) return failure('invalid_credentials')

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
    return controller.signal.aborted ? failure('timeout') : failure('network')
  } finally {
    clearTimeout(timer)
  }

  const status = typeof response.status === 'number' ? response.status : undefined
  if (response.ok) {
    try {
      return { ok: true, prices: parseGoPricing(JSON.parse(text)) }
    } catch {
      return failure('invalid_response', status)
    }
  }
  if (response.status === 401) return failure('unauthorized', 401)
  if (response.status === 403) return failure('forbidden', 403)
  if (response.status === 429) return failure('rate_limited', 429)
  if (response.status >= 500) return failure('server_error', status)
  return failure('http_error', status)
}
