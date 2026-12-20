window.__ModuleLoader__.load({
  id: '@local/opencode-usage',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement
    const {
      useCallback,
      useEffect,
      useLayoutEffect,
      useMemo,
      useRef,
      useState,
    } = React

    const NS = 'opencodeUsage'
    const CHANNEL = '/opencode-usage'
    const PERIOD_KEYS = ['rolling', 'weekly', 'monthly']
    const DEFAULT_CREDENTIAL_REF = 'OPENCODE_API_KEY'

    const DICTIONARIES = {
      en: {
        brand: 'OpenCode',
        'label.rolling': '5h',
        'label.weekly': 'Weekly',
        'label.monthly': 'Monthly',
        checking: 'Checking usage…',
        'errorShort.missing_credentials': 'Not connected',
        'errorShort.unauthorized': 'API key rejected',
        'errorShort.forbidden': 'Go plan required',
        'errorShort.rate_limited': 'Usage check limited',
        'errorShort.network': 'Cannot reach OpenCode',
        'errorShort.unavailable': 'Usage unavailable',
        'summary.base': 'OpenCode usage.',
        'summary.hint': 'Select for reset times and refresh.',
        'summary.reading': '{label}: {percent}% used',
        'title': 'OpenCode usage',
        plan: 'Go',
        'limit.rolling': '5-hour limit',
        'limit.weekly': 'Weekly limit',
        'limit.monthly': 'Monthly limit',
        used: '{percent}% used',
        limitReached: 'Limit reached',
        resetsIn: 'Resets in {time}',
        resetsSoon: 'Resetting now',
        'duration.minutes': '{minutes}m',
        'duration.hours': '{hours}h',
        'duration.hoursMinutes': '{hours}h {minutes}m',
        'duration.days': '{days}d',
        'duration.daysHours': '{days}d {hours}h',
        updatedNow: 'Updated just now',
        updatedSeconds: 'Updated {count}s ago',
        updatedMinutes: 'Updated {count}m ago',
        updatedHours: 'Updated {count}h ago',
        updatedDays: 'Updated {count}d ago',
        refresh: 'Refresh',
        refreshing: 'Refreshing…',
        retry: 'Try again',
        'error.missing_credentials.title': 'Not connected',
        'error.missing_credentials.body': 'Add {credential} to DSH credentials, then refresh. If your key is stored under another name, set credentialRef in the plugin configuration.',
        'error.unauthorized.title': 'API key rejected',
        'error.unauthorized.body': 'OpenCode rejected the API key. Check or rotate {credential} in DSH credentials.',
        'error.forbidden.title': 'Go plan required',
        'error.forbidden.body': 'This credential does not cover an active OpenCode Go subscription.',
        'error.rate_limited.title': 'Usage check limited',
        'error.rate_limited.body': 'OpenCode is temporarily limiting usage checks. Wait a moment and try again.',
        'error.network.title': 'Cannot reach OpenCode',
        'error.network.body': 'Check your connection and try again.',
        'error.unavailable.title': 'Usage unavailable',
        'error.unavailable.body': 'OpenCode returned an unexpected response. Try again shortly.',
        'settings.loading': 'Loading settings…',
        'settings.summary': 'Choose which OpenCode Go usage windows appear in the stats line.',
        'settings.loadFailed': 'Could not load settings: {detail}',
        'settings.intro': 'Choose which OpenCode Go usage windows appear in the conversation stats line beneath the composer.',
        'settings.legend': 'Show in the stats line',
        'settings.rolling.desc': 'The rolling 5-hour limit.',
        'settings.weekly.desc': 'Usage during the current week; resets Monday at 00:00 UTC.',
        'settings.monthly.desc': 'Usage during the current billing month.',
        'settings.empty': 'Select at least one usage window.',
        'settings.hint': 'Uses the {credential} credential from DSH; the key stays on the Host. Select the OpenCode reading in the stats line for reset times and to refresh.',
        'settings.save': 'Save changes',
        'settings.saving': 'Saving…',
        'settings.saved': 'Settings saved.',
        'settings.reset': 'Reset',
        'settings.saveFailed': 'Could not save settings: {detail}',
        'settings.retry': 'Try again',
      },
      zh: {
        brand: 'OpenCode',
        'label.rolling': '5小时',
        'label.weekly': '每周',
        'label.monthly': '每月',
        checking: '正在查询用量…',
        'errorShort.missing_credentials': '未连接',
        'errorShort.unauthorized': 'API 密钥被拒绝',
        'errorShort.forbidden': '需要 Go 套餐',
        'errorShort.rate_limited': '查询过于频繁',
        'errorShort.network': '无法连接 OpenCode',
        'errorShort.unavailable': '用量不可用',
        'summary.base': 'OpenCode 用量。',
        'summary.hint': '点击查看重置时间并刷新。',
        'summary.reading': '{label}：已用 {percent}%',
        'title': 'OpenCode 用量',
        plan: 'Go',
        'limit.rolling': '5 小时限额',
        'limit.weekly': '每周限额',
        'limit.monthly': '每月限额',
        used: '已用 {percent}%',
        limitReached: '已达上限',
        resetsIn: '{time}后重置',
        resetsSoon: '即将重置',
        'duration.minutes': '{minutes} 分钟',
        'duration.hours': '{hours} 小时',
        'duration.hoursMinutes': '{hours} 小时 {minutes} 分钟',
        'duration.days': '{days} 天',
        'duration.daysHours': '{days} 天 {hours} 小时',
        updatedNow: '刚刚更新',
        updatedSeconds: '{count} 秒前更新',
        updatedMinutes: '{count} 分钟前更新',
        updatedHours: '{count} 小时前更新',
        updatedDays: '{count} 天前更新',
        refresh: '刷新',
        refreshing: '正在刷新…',
        retry: '重试',
        'error.missing_credentials.title': '未连接',
        'error.missing_credentials.body': '请将 {credential} 添加到 DSH 凭据，然后刷新。如果密钥保存在其他名称下，请在插件配置中设置 credentialRef。',
        'error.unauthorized.title': 'API 密钥被拒绝',
        'error.unauthorized.body': 'OpenCode 拒绝了此 API 密钥。请在 DSH 凭据中检查或轮换 {credential}。',
        'error.forbidden.title': '需要 Go 套餐',
        'error.forbidden.body': '此凭据没有有效的 OpenCode Go 订阅。',
        'error.rate_limited.title': '查询过于频繁',
        'error.rate_limited.body': 'OpenCode 暂时限制了用量查询。请稍等片刻再重试。',
        'error.network.title': '无法连接 OpenCode',
        'error.network.body': '请检查网络连接后重试。',
        'error.unavailable.title': '用量不可用',
        'error.unavailable.body': 'OpenCode 返回了意外的响应。请稍后重试。',
        'settings.loading': '正在加载设置…',
        'settings.summary': '选择要在统计栏中显示的 OpenCode Go 用量窗口。',
        'settings.loadFailed': '无法加载设置：{detail}',
        'settings.intro': '选择要在输入框下方的会话统计栏中显示的 OpenCode Go 用量窗口。',
        'settings.legend': '在统计栏中显示',
        'settings.rolling.desc': '滚动 5 小时限额。',
        'settings.weekly.desc': '当前周的用量，每周一 00:00 UTC 重置。',
        'settings.monthly.desc': '当前账单周期的用量。',
        'settings.empty': '请至少选择一个用量窗口。',
        'settings.hint': '使用 DSH 凭据中的 {credential}，密钥不会发送到浏览器。点击统计栏中的 OpenCode 读数可查看重置时间并刷新。',
        'settings.save': '保存更改',
        'settings.saving': '正在保存…',
        'settings.saved': '设置已保存。',
        'settings.reset': '重置',
        'settings.saveFailed': '无法保存设置：{detail}',
        'settings.retry': '重试',
      },
    }

    const BASE_CSS = `
.ocu-icon { width: 14px; height: 14px; flex: none; }
.ocu-btn {
  appearance: none; -webkit-appearance: none; display: inline-flex; align-items: center;
  justify-content: center; box-sizing: border-box; min-height: 32px; padding: 0 14px;
  border: 1px solid transparent; border-radius: 8px; font: inherit; font-size: 13px;
  line-height: 18px; font-weight: 500; white-space: nowrap; cursor: pointer; user-select: none;
}
.ocu-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.ocu-btn:disabled, .ocu-btn[aria-disabled='true'] { cursor: default; opacity: .45; }
.ocu-btn-primary { background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); }
.ocu-btn-secondary {
  background: transparent; border-color: var(--dsw-alias-border-l2, var(--dsw-alias-border-l1));
  color: var(--dsw-alias-label-primary);
}
@media (hover: hover) {
  .ocu-btn-primary:hover:not(:disabled):not([aria-disabled='true']) { opacity: .86; }
  .ocu-btn-secondary:hover:not(:disabled):not([aria-disabled='true']) { background: var(--dsw-alias-bg-layer-2); }
}
.ocu-btn-small { min-height: 28px; padding: 0 11px; border-radius: 7px; font-size: 12px; line-height: 16px; }
`

    const PILL_CSS = BASE_CSS + `
.ocu-anchor {
  display: inline-flex; min-width: 0;
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
}
.ocu-pill {
  display: inline-flex; align-items: center; gap: 6px; box-sizing: border-box; max-width: 100%;
  padding: 1px 8px; border: none; border-radius: var(--dsw-radius-sm); background: transparent;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  font: inherit; font-variant-numeric: tabular-nums; line-height: inherit; white-space: nowrap; cursor: pointer;
}
.ocu-pill[aria-expanded='true'] {
  background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-secondary);
}
@media (hover: hover) {
  .ocu-pill:hover {
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
    color: var(--dsw-alias-label-secondary);
  }
}
.ocu-pill:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.ocu-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.ocu-brand { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.ocu-sep {
  margin: 0 6px;
  color: var(--dsw-alias-separator-primary, var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)));
}
.ocu-value { font-variant-numeric: tabular-nums; }
.ocu-state { color: var(--dsw-alias-label-secondary); }
.ocu-limit-note { color: var(--dsw-alias-label-primary); font-weight: 500; }
.ocu-panel {
  position: fixed; z-index: 1100; box-sizing: border-box; width: max-content;
  min-width: min(300px, calc(100vw - 24px)); max-width: min(380px, calc(100vw - 24px));
  max-height: calc(100dvh - 12px - max(12px, var(--dsh-frame-overlay-top, 12px)));
  overflow-x: hidden; overflow-y: auto; padding: 16px; border: 0; border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1));
  backdrop-filter: var(--dsw-menu-backdrop-filter); box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: default; text-align: left;
}
.ocu-panel:focus { outline: none; }
.ocu-panel-head {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 8px;
  color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 500;
}
.ocu-panel-title { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.ocu-badge {
  padding: 1px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, transparent); color: var(--dsw-alias-label-primary);
  font-size: 11px; line-height: 16px; font-weight: 500;
}
.ocu-panel-rule { margin-bottom: 12px; border-top: 0.5px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l1)); }
.ocu-panel-message { padding: 4px 0; color: var(--dsw-alias-label-secondary); }
.ocu-error { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.ocu-error-title { color: var(--dsw-alias-label-primary); font-weight: 500; }
.ocu-error-body { margin: 0; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.ocu-meters { display: flex; flex-direction: column; gap: 14px; }
.ocu-meter { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ocu-meter-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.ocu-meter-label { color: var(--dsw-alias-label-secondary); }
.ocu-meter-value { color: var(--dsw-alias-label-primary); font-weight: 500; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ocu-track { height: 6px; border-radius: 999px; background: var(--dsw-alias-border-l1); overflow: hidden; }
.ocu-fill { height: 100%; border-radius: inherit; background: var(--dsw-alias-brand-primary); }
.ocu-fill.ocu-tone-limit { background: var(--dsw-alias-state-error-primary); }
.ocu-meter-foot {
  display: flex; align-items: baseline; justify-content: space-between; gap: 12px;
  color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums;
}
.ocu-status-limit { color: var(--dsw-alias-label-primary); font-weight: 500; white-space: nowrap; }
.ocu-panel-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 14px;
  padding-top: 10px; border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.ocu-updated { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; white-space: nowrap; }
`

    const CONFIG_CSS = BASE_CSS + `
.ocu-config { display: flex; flex-direction: column; max-width: 680px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
.ocu-form { display: flex; flex-direction: column; gap: 16px; margin: 0; }
.ocu-intro { margin: 0; color: var(--dsw-alias-label-secondary); }
.ocu-fieldset { display: flex; flex-direction: column; min-width: 0; margin: 0; padding: 0; border: 0; }
.ocu-legend { margin-bottom: 8px; padding: 0; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; line-height: 20px; }
.ocu-options {
  display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
}
.ocu-option { display: flex; align-items: flex-start; gap: 12px; padding: 12px 14px; cursor: pointer; }
.ocu-option + .ocu-option { border-top: 1px solid var(--dsw-alias-border-l1); }
@media (hover: hover) {
  .ocu-option:hover { background: var(--dsw-alias-bg-layer-2); }
}
.ocu-option-disabled, .ocu-option-disabled:hover { background: transparent; cursor: default; opacity: .68; }
.ocu-check {
  width: 16px; height: 16px; flex: none; margin: 2px 0 0; accent-color: var(--dsw-alias-brand-primary); cursor: pointer;
}
.ocu-check:disabled { cursor: default; }
.ocu-check:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 3px; }
.ocu-option-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ocu-option-title { color: var(--dsw-alias-label-primary); font-weight: 500; }
.ocu-option-desc { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.ocu-validation { margin-top: 8px; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; font-weight: 500; }
.ocu-hint { display: flex; align-items: flex-start; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.ocu-hint .ocu-icon { margin-top: 2px; }
.ocu-banner {
  padding: 8px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); font-size: 12px; line-height: 18px; overflow-wrap: anywhere;
}
.ocu-banner-saved { color: var(--dsw-alias-label-primary); }
.ocu-banner-error { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-state-error-primary); }
.ocu-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.ocu-settings-message { padding: 4px 0; color: var(--dsw-alias-label-secondary); }
.ocu-settings-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
`

    function errorText(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function errorGroup(code) {
      switch (code) {
        case 'missing_credentials':
        case 'invalid_credentials':
        case 'credential_error':
          return 'missing_credentials'
        case 'unauthorized':
          return 'unauthorized'
        case 'forbidden':
          return 'forbidden'
        case 'rate_limited':
          return 'rate_limited'
        case 'timeout':
        case 'network':
          return 'network'
        default:
          return 'unavailable'
      }
    }

    function errorCopy(t, error, credentialRef) {
      const group = errorGroup(error.code)
      return {
        group,
        short: t('errorShort.' + group),
        title: t('error.' + group + '.title'),
        body: t('error.' + group + '.body', { credential: credentialRef }),
      }
    }

    function toneFor(meter) {
      if (meter.status === 'rate-limited' || meter.percent >= 100) return 'limit'
      return 'normal'
    }

    function formatPercent(value) {
      return String(Math.round(value * 10) / 10)
    }

    function formatReset(t, iso, now) {
      const target = Date.parse(iso)
      if (!Number.isFinite(target)) return null
      const remaining = target - now
      if (remaining <= 0) return null
      const totalMinutes = Math.max(1, Math.ceil(remaining / 60_000))
      if (totalMinutes < 60) return t('duration.minutes', { minutes: totalMinutes })
      const totalHours = Math.floor(totalMinutes / 60)
      if (totalHours < 24) {
        const minutes = totalMinutes % 60
        return minutes === 0
          ? t('duration.hours', { hours: totalHours })
          : t('duration.hoursMinutes', { hours: totalHours, minutes })
      }
      const days = Math.floor(totalHours / 24)
      const hours = totalHours % 24
      return hours === 0
        ? t('duration.days', { days })
        : t('duration.daysHours', { days, hours })
    }

    function formatUpdated(t, ageMs) {
      const age = Math.max(0, ageMs)
      if (age < 10_000) return t('updatedNow')
      const seconds = Math.floor(age / 1_000)
      if (seconds < 60) return t('updatedSeconds', { count: seconds })
      const minutes = Math.floor(seconds / 60)
      if (minutes < 60) return t('updatedMinutes', { count: minutes })
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return t('updatedHours', { count: hours })
      return t('updatedDays', { count: Math.floor(hours / 24) })
    }

    function UsageIcon() {
      return h('svg', {
        className: 'ocu-icon', viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
      h('rect', { x: 1.5, y: 2.25, width: 13, height: 2.5, rx: 1.25, fill: 'currentColor', opacity: .28 }),
      h('rect', { x: 1.5, y: 2.25, width: 9.75, height: 2.5, rx: 1.25, fill: 'currentColor' }),
      h('rect', { x: 1.5, y: 6.75, width: 13, height: 2.5, rx: 1.25, fill: 'currentColor', opacity: .28 }),
      h('rect', { x: 1.5, y: 6.75, width: 6.5, height: 2.5, rx: 1.25, fill: 'currentColor' }),
      h('rect', { x: 1.5, y: 11.25, width: 13, height: 2.5, rx: 1.25, fill: 'currentColor', opacity: .28 }),
      h('rect', { x: 1.5, y: 11.25, width: 3.5, height: 2.5, rx: 1.25, fill: 'currentColor' }))
    }

    function useUsage(connection) {
      const [snapshot, setSnapshot] = useState(null)
      const [transportError, setTransportError] = useState(null)
      const [initialLoading, setInitialLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const mounted = useRef(true)
      const busy = useRef(null)
      const lastAttempt = useRef(0)

      const request = useCallback(manual => {
        if (manual) setRefreshing(true)
        let work = busy.current
        if (work === null) {
          work = (async () => {
            lastAttempt.current = Date.now()
            let result
            try {
              result = await connection.rpc.call(CHANNEL, 'snapshot', { force: manual === true })
            } catch {
              if (mounted.current) setTransportError({ code: 'transport' })
              return
            }
            if (!mounted.current) return
            if (result.ok) {
              setSnapshot(result.value)
              setTransportError(null)
            } else {
              setTransportError({ code: result.error?.code || 'internal' })
            }
          })()
          busy.current = work
          work.finally(() => { if (busy.current === work) busy.current = null })
        }
        return work.finally(() => {
          if (!mounted.current) return
          setInitialLoading(false)
          if (manual) setRefreshing(false)
        })
      }, [connection])

      useEffect(() => {
        mounted.current = true
        void request(false)
        return () => { mounted.current = false }
      }, [request])

      const refreshMs = typeof snapshot?.refreshMs === 'number' && snapshot.refreshMs >= 5_000
        ? snapshot.refreshMs
        : 60_000

      useEffect(() => {
        const tick = () => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
          void request(false)
        }
        const onVisibility = () => {
          if (document.visibilityState === 'visible' && Date.now() - lastAttempt.current >= refreshMs) void request(false)
        }
        const timer = setInterval(tick, refreshMs)
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [request, refreshMs])

      const refresh = useCallback(() => request(true), [request])
      return { snapshot, transportError, initialLoading, refreshing, refresh }
    }

    function OpenCodeUsagePill({ t }) {
      const { snapshot, transportError, initialLoading, refreshing, refresh } = useUsage(connection)
      const [open, setOpen] = useState(false)
      const [position, setPosition] = useState(null)
      const [now, setNow] = useState(() => Date.now())
      const rootRef = useRef(null)
      const buttonRef = useRef(null)
      const panelRef = useRef(null)
      const refreshButtonRef = useRef(null)
      const dialogId = 'ocu-dialog-' + useMemo(() => Math.random().toString(36).slice(2, 10), [])

      const periods = useMemo(() => {
        const configured = snapshot?.periods
        return Array.isArray(configured) ? PERIOD_KEYS.filter(key => configured.includes(key)) : PERIOD_KEYS
      }, [snapshot])

      const effectiveError = transportError || snapshot?.error || null
      const credentialRef = typeof snapshot?.credentialRef === 'string' ? snapshot.credentialRef : DEFAULT_CREDENTIAL_REF
      const usage = effectiveError === null && snapshot !== null ? snapshot.usage : null
      const ready = usage !== null && usage !== undefined
      const loading = !ready && effectiveError === null && (initialLoading || snapshot === null)
      const copy = effectiveError === null ? null : errorCopy(t, effectiveError, credentialRef)

      const reposition = useCallback(() => {
        const trigger = buttonRef.current
        const panel = panelRef.current
        if (trigger === null || panel === null) return
        const rect = trigger.getBoundingClientRect()
        const viewport = window.visualViewport
        const viewportLeft = viewport?.offsetLeft ?? 0
        const viewportTop = viewport?.offsetTop ?? 0
        const viewportWidth = viewport?.width ?? window.innerWidth
        const viewportHeight = viewport?.height ?? window.innerHeight
        const width = panel.offsetWidth
        const height = panel.offsetHeight
        const gap = 8
        const inset = 12
        const overlayTop = parseFloat(getComputedStyle(panel).getPropertyValue('--dsh-frame-overlay-top'))
        const topInset = Math.max(inset, Number.isFinite(overlayTop) ? overlayTop : inset)
        let left = rect.left + (rect.width - width) / 2
        const minLeft = viewportLeft + inset
        const maxLeft = Math.max(minLeft, viewportLeft + viewportWidth - width - inset)
        left = Math.min(Math.max(left, minLeft), maxLeft)
        const minTop = viewportTop + topInset
        const maxTop = Math.max(minTop, viewportTop + viewportHeight - height - inset)
        let top = rect.top - height - gap
        if (top < minTop) {
          const below = rect.bottom + gap
          top = below + height <= viewportTop + viewportHeight - inset
            ? below
            : Math.min(maxTop, Math.max(minTop, rect.top - height - gap))
        }
        const next = { left: Math.round(left), top: Math.round(top), ready: true }
        setPosition(previous => previous !== null && previous.left === next.left && previous.top === next.top && previous.ready
          ? previous
          : next)
      }, [])

      useEffect(() => {
        if (!open) return undefined
        setNow(Date.now())
        const timer = setInterval(() => setNow(Date.now()), 15_000)
        return () => clearInterval(timer)
      }, [open, snapshot?.fetchedAt])

      useLayoutEffect(() => {
        if (!open) {
          setPosition(null)
          return undefined
        }
        reposition()
        panelRef.current?.focus({ preventScroll: true })
        let observer
        if (typeof ResizeObserver !== 'undefined' && panelRef.current !== null) {
          observer = new ResizeObserver(reposition)
          observer.observe(panelRef.current)
        }
        const frame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(reposition) : null
        const visualViewport = window.visualViewport
        window.addEventListener('resize', reposition)
        window.addEventListener('scroll', reposition, true)
        visualViewport?.addEventListener('resize', reposition)
        visualViewport?.addEventListener('scroll', reposition)
        return () => {
          if (observer !== undefined) observer.disconnect()
          if (frame !== null) cancelAnimationFrame(frame)
          window.removeEventListener('resize', reposition)
          window.removeEventListener('scroll', reposition, true)
          visualViewport?.removeEventListener('resize', reposition)
          visualViewport?.removeEventListener('scroll', reposition)
        }
      }, [open, reposition])

      useEffect(() => {
        if (!open) return
        const panel = panelRef.current
        if (panel === null || panel.contains(document.activeElement)) return
        const target = refreshButtonRef.current || panel
        target.focus({ preventScroll: true })
      }, [open, ready, refreshing, effectiveError])

      useEffect(() => {
        if (!open) return undefined
        const dismiss = event => {
          const target = event.target
          if (!(target instanceof Node)) return
          if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
          setOpen(false)
        }
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            event.preventDefault()
            setOpen(false)
            buttonRef.current?.focus({ preventScroll: true })
            return
          }
          if (event.key !== 'Tab') return
          const panel = panelRef.current
          if (panel === null) return
          const focusable = Array.from(panel.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )).filter(element => element.getClientRects().length > 0)
          const active = document.activeElement
          if (focusable.length === 0) {
            event.preventDefault()
            panel.focus({ preventScroll: true })
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (!panel.contains(active) || active === panel) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus({ preventScroll: true })
          } else if (event.shiftKey && active === first) {
            event.preventDefault()
            last.focus({ preventScroll: true })
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus({ preventScroll: true })
          }
        }
        document.addEventListener('pointerdown', dismiss, true)
        document.addEventListener('click', dismiss, true)
        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('pointerdown', dismiss, true)
          document.removeEventListener('click', dismiss, true)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [open])

      const stateLabel = loading ? t('checking') : copy?.short ?? t('errorShort.unavailable')
      const baseSummary = t('summary.base')
      const hint = t('summary.hint')
      let ariaLabel = baseSummary + ' ' + stateLabel
      if (ready) {
        const parts = []
        for (const period of periods) {
          const meter = usage[period]
          if (meter === undefined) continue
          parts.push(t('summary.reading', {
            label: t('limit.' + period),
            percent: formatPercent(meter.percent),
          }) + (toneFor(meter) === 'limit' ? ' (' + t('limitReached') + ')' : '') + '.')
        }
        ariaLabel = [baseSummary, ...parts, hint].join(' ')
      } else if (copy !== null) {
        ariaLabel = [baseSummary, copy.title + '.', copy.body, hint].join(' ')
      } else {
        ariaLabel = [baseSummary, stateLabel, hint].join(' ')
      }

      const label = [h('span', { key: 'brand', className: 'ocu-brand' }, t('brand'))]
      if (ready) {
        for (const period of periods) {
          const meter = usage[period]
          if (meter === undefined) continue
          const tone = toneFor(meter)
          label.push(h('span', { key: 'sep-' + period, className: 'ocu-sep', 'aria-hidden': 'true' }, '·'))
          const reading = [
            t('label.' + period) + ' ',
            h('span', { key: 'value', className: 'ocu-value' }, formatPercent(meter.percent) + '%'),
          ]
          if (tone === 'limit') {
            reading.push(h('span', { key: 'limit', className: 'ocu-limit-note' }, ' (' + t('limitReached') + ')'))
          }
          label.push(h('span', { key: period, className: 'ocu-reading' }, reading))
        }
      } else {
        label.push(h('span', { key: 'sep-state', className: 'ocu-sep', 'aria-hidden': 'true' }, '·'))
        label.push(h('span', { key: 'state', className: 'ocu-state' }, stateLabel))
      }

      let panel = null
      if (open) {
        let body
        if (ready) {
          body = h(React.Fragment, null,
            h('div', { className: 'ocu-meters' }, periods.map(period => {
              const meter = usage[period]
              if (meter === undefined) return null
              const tone = toneFor(meter)
              const toneClass = tone === 'normal' ? '' : ' ocu-tone-' + tone
              const percent = formatPercent(meter.percent)
              const reset = formatReset(t, meter.resetsAt, now)
              return h('div', { key: period, className: 'ocu-meter' },
                h('div', { className: 'ocu-meter-head' },
                  h('span', { className: 'ocu-meter-label' }, t('limit.' + period)),
                  h('span', { className: 'ocu-meter-value' }, t('used', { percent }))),
                h('div', {
                  className: 'ocu-track',
                  role: 'progressbar',
                  'aria-label': t('limit.' + period),
                  'aria-valuemin': 0,
                  'aria-valuemax': 100,
                  'aria-valuenow': meter.percent,
                  'aria-valuetext': t('used', { percent }),
                }, h('div', {
                  className: 'ocu-fill' + toneClass,
                  style: { width: Math.max(0, Math.min(100, meter.percent)) + '%' },
                })),
                h('div', { className: 'ocu-meter-foot' },
                  h('span', null, reset === null ? t('resetsSoon') : t('resetsIn', { time: reset })),
                  tone === 'limit'
                    ? h('span', { className: 'ocu-status-limit' }, t('limitReached'))
                    : null))
            })),
            h('div', { className: 'ocu-panel-foot' },
              h('span', { className: 'ocu-updated' }, formatUpdated(t, now - (typeof snapshot.fetchedAt === 'number' ? snapshot.fetchedAt : now))),
              h('button', {
                ref: refreshButtonRef,
                type: 'button', className: 'ocu-btn ocu-btn-secondary ocu-btn-small',
                'aria-disabled': refreshing || transportError !== null ? 'true' : undefined,
                onClick: () => { if (!refreshing && transportError === null) void refresh() },
              }, refreshing ? t('refreshing') : t('refresh'))))
        } else if (copy !== null) {
          body = h('div', { className: 'ocu-error', role: 'alert' },
            h('div', { className: 'ocu-error-title' }, copy.title),
            h('p', { className: 'ocu-error-body' }, copy.body),
            h('button', {
              ref: refreshButtonRef,
              type: 'button', className: 'ocu-btn ocu-btn-secondary ocu-btn-small',
              'aria-disabled': refreshing ? 'true' : undefined,
              onClick: () => { if (!refreshing) void refresh() },
            }, refreshing ? t('refreshing') : t('retry')))
        } else {
          body = h('div', { className: 'ocu-panel-message', role: 'status' }, t('checking'))
        }
        panel = createPortal(h('div', {
          id: dialogId, ref: panelRef, role: 'dialog', 'aria-label': t('title'), 'aria-busy': refreshing || undefined,
          className: 'ocu-panel', tabIndex: -1,
          style: {
            left: position === null ? 0 : position.left,
            top: position === null ? 0 : position.top,
            visibility: position !== null && position.ready ? 'visible' : 'hidden',
          },
        },
        h('div', { className: 'ocu-panel-head' },
          h('span', { className: 'ocu-panel-title' }, h(UsageIcon), h('span', null, t('title'))),
          ready ? h('span', { className: 'ocu-badge' }, t('plan')) : null),
        h('div', { className: 'ocu-panel-rule', 'aria-hidden': 'true' }),
        body), document.body)
      }

      return h(React.Fragment, null,
        h('style', null, PILL_CSS),
        h('span', { ref: rootRef, className: 'ocu-anchor', 'data-composer-stat': 'opencode-usage' },
          h('button', {
            ref: buttonRef,
            type: 'button',
            className: 'ocu-pill',
            title: ariaLabel,
            'aria-label': ariaLabel,
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            'aria-controls': open ? dialogId : undefined,
            onClick: () => setOpen(value => !value),
          }, h(UsageIcon), h('span', { className: 'ocu-label' }, label))),
        panel)
    }

    const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

    function samePeriods(left, right) {
      return left.length === right.length && left.every((value, index) => value === right[index])
    }

    function canonicalPeriods(value) {
      return Array.isArray(value) ? PERIOD_KEYS.filter(key => value.includes(key)) : []
    }

    function OpenCodeUsageForm({ t }) {
      const [state, setState] = useState({
        phase: 'loading',
        saved: [],
        draft: [],
        credentialRef: DEFAULT_CREDENTIAL_REF,
        saving: false,
        notice: null,
        error: null,
      })
      const mounted = useRef(true)
      const loadSequence = useRef(0)

      const load = useCallback(async () => {
        const sequence = ++loadSequence.current
        setState(previous => ({ ...previous, phase: 'loading', notice: null, error: null }))
        try {
          const result = await connection.rpc.call(CHANNEL, 'getSettings', null)
          if (!mounted.current || sequence !== loadSequence.current) return
          if (!result.ok) throw new Error(result.error?.message || 'The settings request failed.')
          const value = result.value || {}
          const periods = canonicalPeriods(value.periods)
          if (periods.length === 0) throw new Error('The plugin returned no selected usage windows.')
          setState({
            phase: 'ready',
            saved: periods,
            draft: periods,
            credentialRef: typeof value.credentialRef === 'string' ? value.credentialRef : DEFAULT_CREDENTIAL_REF,
            saving: false,
            notice: null,
            error: null,
          })
        } catch (error) {
          if (!mounted.current || sequence !== loadSequence.current) return
          setState(previous => ({ ...previous, phase: 'loadError', error: errorText(error), notice: null }))
        }
      }, [connection])

      useEffect(() => {
        mounted.current = true
        void load()
        return () => {
          mounted.current = false
          loadSequence.current += 1
        }
      }, [load])

      const dirty = state.phase === 'ready' && !samePeriods(state.saved, state.draft)
      const canSave = dirty && state.draft.length > 0 && !state.saving

      const toggle = useCallback(key => {
        setState(previous => {
          if (previous.phase !== 'ready' || previous.saving) return previous
          const draft = previous.draft.includes(key)
            ? previous.draft.filter(value => value !== key)
            : canonicalPeriods([...previous.draft, key])
          return { ...previous, draft, notice: null, error: null }
        })
      }, [])

      const reset = useCallback(() => {
        setState(previous => previous.phase === 'ready' && !previous.saving
          ? { ...previous, draft: [...previous.saved], notice: null, error: null }
          : previous)
      }, [])

      const save = useCallback(async () => {
        if (!canSave) return
        const desired = canonicalPeriods(state.draft)
        setState(previous => ({ ...previous, saving: true, notice: null, error: null }))
        let saved = false
        let failure = null
        try {
          const result = await connection.rpc.call(CHANNEL, 'saveSettings', { periods: desired })
          if (result.ok) saved = true
          else failure = result.error?.message || 'The settings request failed.'
        } catch (error) {
          failure = errorText(error)
        }
        if (!saved) {
          // An accepted edit restarts the Host row. If the old reply was lost in
          // that hand-off, read the persisted selection back before reporting an error.
          for (const delay of [180, 360, 720, 1200]) {
            await wait(delay)
            if (!mounted.current) return
            try {
              const current = await connection.rpc.call(CHANNEL, 'getSettings', null)
              if (current.ok && samePeriods(canonicalPeriods(current.value?.periods), desired)) {
                saved = true
                failure = null
                break
              }
            } catch {
              // The replacement Host half may still be starting.
            }
          }
        }
        if (!mounted.current) return
        setState(previous => saved
          ? { ...previous, saved: desired, draft: desired, saving: false, notice: 'saved', error: null }
          : { ...previous, saving: false, notice: null, error: failure || 'The settings were not saved.' })
      }, [canSave, connection, state.draft])

      const saving = state.saving
      return h('div', { className: 'ocu-config' },
        h('style', null, CONFIG_CSS),
        state.phase === 'loading'
          ? h('div', { className: 'ocu-settings-message', role: 'status' }, t('settings.loading'))
          : state.phase === 'loadError'
            ? h('div', { className: 'ocu-settings-error', role: 'alert' },
              h('span', null, t('settings.loadFailed', { detail: state.error })),
              h('button', { type: 'button', className: 'ocu-btn ocu-btn-secondary', onClick: () => { void load() } }, t('settings.retry')))
            : h('form', { className: 'ocu-form', noValidate: true, onSubmit: event => { event.preventDefault(); void save() } },
              h('p', { className: 'ocu-intro' }, t('settings.intro')),
              h('fieldset', { className: 'ocu-fieldset', disabled: saving },
                h('legend', { className: 'ocu-legend' }, t('settings.legend')),
                h('div', { className: 'ocu-options' }, PERIOD_KEYS.map(key => {
                  const id = 'ocu-period-' + key
                  const checked = state.draft.includes(key)
                  return h('label', {
                    key, htmlFor: id,
                    className: 'ocu-option' + (saving ? ' ocu-option-disabled' : ''),
                  },
                  h('input', {
                    id, type: 'checkbox', className: 'ocu-check', checked,
                    'aria-describedby': id + '-desc',
                    onChange: () => toggle(key),
                  }),
                  h('span', { className: 'ocu-option-text' },
                    h('span', { className: 'ocu-option-title' }, t('limit.' + key)),
                    h('span', { id: id + '-desc', className: 'ocu-option-desc' }, t('settings.' + key + '.desc'))))
                }))),
              state.draft.length === 0
                ? h('div', { className: 'ocu-validation', role: 'alert' }, t('settings.empty'))
                : null,
              h('div', { className: 'ocu-hint' }, h(UsageIcon), h('span', null, t('settings.hint', { credential: state.credentialRef }))),
              state.error !== null
                ? h('div', { className: 'ocu-banner ocu-banner-error', role: 'alert' }, t('settings.saveFailed', { detail: state.error }))
                : state.notice === 'saved'
                  ? h('div', { className: 'ocu-banner ocu-banner-saved', role: 'status' }, t('settings.saved'))
                  : null,
              h('div', { className: 'ocu-actions' },
                h('button', {
                  type: 'button', className: 'ocu-btn ocu-btn-secondary',
                  disabled: !dirty || saving, onClick: reset,
                }, t('settings.reset')),
                h('button', {
                  type: 'submit', className: 'ocu-btn ocu-btn-primary',
                  disabled: !canSave,
                }, saving ? t('settings.saving') : t('settings.save')))))
    }

    function OpenCodeUsageSettings({ t, view }) {
      if (view === 'summary') return t('settings.summary')
      return h(OpenCodeUsageForm, { t })
    }

    let connection

    return {
      inject: ['slots', 'connection', 'locale'],
      apply(ctx) {
        connection = ctx.connection ?? ctx.get('connection')
        if (connection === undefined) throw new Error('opencode-usage: the Client connection service is unavailable')
        ctx.effect(
          () => ctx.locale.register(NS, DICTIONARIES),
          'opencode-usage: locale dictionaries',
        )
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'opencode-usage',
          order: 2,
          locale: NS,
        }, OpenCodeUsagePill))
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: '@local/opencode-usage#opencode-usage',
          locale: NS,
        }, OpenCodeUsageSettings))
      },
    }
  },
})
