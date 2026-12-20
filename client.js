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
    const DISPLAY_KEYS = ['sessionCost', ...PERIOD_KEYS]
    const DEFAULT_CREDENTIAL_REF = 'OPENCODE_API_KEY'
    const DEFAULT_COST_PRECISION = 2
    const MIN_COST_PRECISION = 0
    const MAX_COST_PRECISION = 6
    const PLAN_KEYS = ['go', 'go-plus', 'go-teams']
    const DEFAULT_PLAN = 'go'
    const COMPACT_MODE_KEYS = ['dsh', 'on', 'off']
    const DEFAULT_COMPACT_MODE = 'dsh'

    const DICTIONARIES = {
      en: {
        brand: 'OpenCode',
        'label.sessionCost': 'Cost',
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
        'summary.hint': 'Select for session cost, reset times, and refresh.',
        'summary.reading': '{label}: {percent}% used',
        'summary.sessionCost': 'Session cost: {amount}, estimated.',
        'title': 'OpenCode usage',
        'plan.go': 'Go',
        'plan.go-plus': 'Go Plus',
        'plan.go-teams': 'Go Teams',
        'compactMode.dsh': 'DSH settings',
        'compactMode.on': 'On',
        'compactMode.off': 'Off',
        'cost.session': 'Session cost',
        'cost.loading': 'Estimating session cost…',
        'cost.note': 'Estimated from {count} model calls at OpenCode Go rates.',
        'cost.noteWithSubagents': 'Estimated from {count} model calls across {sessions} sessions (this conversation and its subagents) at OpenCode Go rates.',
        'cost.noCalls': 'No billable model calls yet.',
        'cost.onlyGo': 'Available for OpenCode Go model calls only.',
        'cost.pricingUnavailable': 'OpenCode Go pricing is unavailable right now.',
        'cost.subagentUnavailable': 'Some subagent sessions could not be read, so Session cost is unavailable.',
        'cost.noSession': 'This session is not available on the Host.',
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
        'settings.summary': 'Choose which readings appear in the stats text, how compact it is, and which plan badge the details panel shows. The details panel always shows everything.',
        'settings.loadFailed': 'Could not load settings: {detail}',
        'settings.intro': 'Choose which readings appear in the stats text beneath the composer, how compact it is, and which badge the details panel shows. Selecting the reading always opens Session cost and all usage windows, regardless of these choices.',
        'settings.legend': 'Show in the stats line',
        'settings.sessionCost.desc': 'Estimated cost of this conversation in USD at OpenCode Go rates.',
        'settings.precision.title': 'Cost precision',
        'settings.precision.desc': 'Decimal places shown for Session cost, from 0 to 6. Defaults to 2.',
        'settings.precision.invalid': 'Enter a whole number from 0 to 6.',
        'settings.compactMode.title': 'Compact mode',
        'settings.compactMode.desc': 'DSH settings follows your Performance & usage preference in DSH. On hides the OpenCode name, all status labels, and the dollar sign on Cost; Off keeps the detailed text. The details panel always stays fully labeled.',
        'settings.plan.title': 'Subscription plan',
        'settings.plan.desc': 'Controls the badge in the details panel. OpenCode does not report your Go tier, so choose the plan you subscribe to.',
        'settings.rolling.desc': 'The rolling 5-hour limit.',
        'settings.weekly.desc': 'Usage during the current week; resets Monday at 00:00 UTC.',
        'settings.monthly.desc': 'Usage during the current billing month.',
        'settings.empty': 'Select at least one reading.',
        'settings.hint': 'Uses the {credential} credential from DSH; the key stays on the Host. Readings and Compact mode control the stats text. Cost precision also applies in the details panel, and Subscription plan selects its badge. Compact text hides the OpenCode name, all labels, and the dollar sign on Cost. The details panel always stays fully labeled.',
        'settings.save': 'Save changes',
        'settings.saving': 'Saving…',
        'settings.saved': 'Settings saved.',
        'settings.reset': 'Reset',
        'settings.saveFailed': 'Could not save settings: {detail}',
        'settings.retry': 'Try again',
      },
      zh: {
        brand: 'OpenCode',
        'label.sessionCost': '费用',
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
        'summary.hint': '点击查看会话费用、重置时间并刷新。',
        'summary.reading': '{label}：已用 {percent}%',
        'summary.sessionCost': '会话费用：约 {amount}。',
        'title': 'OpenCode 用量',
        'plan.go': 'Go',
        'plan.go-plus': 'Go Plus',
        'plan.go-teams': 'Go Teams',
        'compactMode.dsh': 'DSH 设置',
        'compactMode.on': '开',
        'compactMode.off': '关',
        'cost.session': '会话费用',
        'cost.loading': '正在估算会话费用…',
        'cost.note': '按 OpenCode Go 费率，根据 {count} 次模型调用估算。',
        'cost.noteWithSubagents': '按 OpenCode Go 费率，根据本会话及其子代理共 {sessions} 个会话中的 {count} 次模型调用估算。',
        'cost.noCalls': '暂无计费的模型调用。',
        'cost.onlyGo': '仅支持 OpenCode Go 模型调用。',
        'cost.pricingUnavailable': '暂时无法获取 OpenCode Go 费率。',
        'cost.subagentUnavailable': '部分子代理会话无法读取，因此会话费用不可用。',
        'cost.noSession': '主机端找不到此会话。',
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
        'settings.summary': '选择统计文字中显示的读数、简洁程度，以及详情面板中显示的套餐徽标。详情面板始终显示全部信息。',
        'settings.loadFailed': '无法加载设置：{detail}',
        'settings.intro': '选择输入框下方统计文字中显示的读数、简洁程度，以及详情面板中显示的徽标。无论这些选项如何，点击读数始终打开会话费用和全部用量窗口。',
        'settings.legend': '在统计栏中显示',
        'settings.sessionCost.desc': '按 OpenCode Go 费率估算此会话的美元费用。',
        'settings.precision.title': '费用精度',
        'settings.precision.desc': '会话费用显示的小数位数，范围为 0 到 6，默认为 2。',
        'settings.precision.invalid': '请输入 0 到 6 之间的整数。',
        'settings.compactMode.title': '简洁模式',
        'settings.compactMode.desc': '“DSH 设置”跟随 DSH 的“性能与用量”偏好。“开”会隐藏统计文字中的 OpenCode 名称、所有状态标签以及费用前的美元符号；“关”始终保留完整文字。详情面板不受影响，始终显示完整标签。',
        'settings.plan.title': '订阅套餐',
        'settings.plan.desc': '控制详情面板中的徽标。OpenCode 不会报告你的 Go 套餐级别，请选择你订阅的套餐。',
        'settings.rolling.desc': '滚动 5 小时限额。',
        'settings.weekly.desc': '当前周的用量，每周一 00:00 UTC 重置。',
        'settings.monthly.desc': '当前账单周期的用量。',
        'settings.empty': '请至少选择一个显示项。',
        'settings.hint': '使用 DSH 凭据中的 {credential}，密钥不会发送到浏览器。读数和简洁模式控制统计文字；费用精度同时影响统计文字和详情面板，订阅套餐决定详情面板中的徽标。简洁文字会隐藏 OpenCode 名称、所有标签和费用前的美元符号，详情面板始终显示完整标签。',
        'settings.save': '保存更改',
        'settings.saving': '正在保存…',
        'settings.saved': '设置已保存。',
        'settings.reset': '重置',
        'settings.saveFailed': '无法保存设置：{detail}',
        'settings.retry': '重试',
      },
    }

    const BASE_CSS = `
.ocu-dollar { display: block; width: 15px; height: 15px; flex: none; }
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
.ocu-cost {
  display: flex; flex-direction: column; gap: 3px; margin-bottom: 14px; padding-bottom: 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.ocu-cost-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.ocu-cost-label { color: var(--dsw-alias-label-secondary); }
.ocu-cost-value {
  color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 18px;
  font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap;
}
.ocu-cost-note { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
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
.ocu-precision {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1);
}
.ocu-precision-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ocu-precision-input {
  appearance: textfield; -moz-appearance: textfield; box-sizing: border-box; width: 72px; flex: none; padding: 6px 8px;
  border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l1));
  border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 18px; font-variant-numeric: tabular-nums; text-align: center;
}
.ocu-precision-input::-webkit-inner-spin-button, .ocu-precision-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
.ocu-precision-input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.ocu-precision-input:disabled { opacity: .55; cursor: default; }
.ocu-select {
  box-sizing: border-box; min-width: 112px; flex: none; padding: 6px 8px;
  border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-l1));
  border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 18px; cursor: pointer;
}
.ocu-select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.ocu-select:disabled { opacity: .55; cursor: default; }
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

    function formatUsd(amount, precision = DEFAULT_COST_PRECISION) {
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return null
      const digits = Number.isInteger(precision) && precision >= MIN_COST_PRECISION && precision <= MAX_COST_PRECISION
        ? precision
        : DEFAULT_COST_PRECISION
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(amount)
    }

    function costNote(t, cost) {
      if (cost.status === 'ok') {
        if (cost.calls === 0) return t('cost.noCalls')
        if (typeof cost.sessionCount === 'number' && cost.sessionCount > 1) {
          return t('cost.noteWithSubagents', { count: cost.calls, sessions: cost.sessionCount })
        }
        return t('cost.note', { count: cost.calls })
      }
      if (cost.reason === 'unsupported_models') return t('cost.onlyGo')
      if (cost.reason === 'session_unavailable') return t('cost.noSession')
      if (cost.reason === 'subagent_unavailable') return t('cost.subagentUnavailable')
      return t('cost.pricingUnavailable')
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

    function DollarIcon() {
      return h('svg', {
        className: 'ocu-dollar', viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
      h('circle', { cx: 8, cy: 8, r: 6.15, fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, opacity: 0.55 }),
      h('path', { d: 'M8 3.5V12.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.35, strokeLinecap: 'round' }),
      h('path', {
        d: 'M10.25 5.85C9.9 5.05 9.05 4.65 8 4.65C6.65 4.65 5.75 5.3 5.75 6.3C5.75 7.35 6.65 7.75 8 8.05C9.35 8.35 10.25 8.75 10.25 9.85C10.25 10.9 9.3 11.45 8 11.45C6.8 11.45 5.9 10.95 5.45 10.05',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round',
      }))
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

    function useSessionCost(connection, sessionId, signalKey) {
      const [cost, setCost] = useState(null)
      const [transportError, setTransportError] = useState(null)
      const [initialLoading, setInitialLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const mounted = useRef(true)
      const sequence = useRef(0)

      const request = useCallback(async manual => {
        const id = ++sequence.current
        if (manual) setRefreshing(true)
        if (typeof sessionId !== 'string' || sessionId === '') {
          if (mounted.current) {
            setCost(null)
            setTransportError({ code: 'session_unavailable' })
            setInitialLoading(false)
            if (manual) setRefreshing(false)
          }
          return
        }
        let result
        try {
          result = await connection.rpc.call(CHANNEL, 'sessionCost', { sessionId, refresh: manual === true })
        } catch {
          if (mounted.current && id === sequence.current) {
            setTransportError({ code: 'transport' })
            setInitialLoading(false)
          }
          if (mounted.current && manual) setRefreshing(false)
          return
        }
        if (!mounted.current) return
        if (id === sequence.current) {
          if (result.ok) {
            setCost(result.value)
            setTransportError(null)
          } else {
            setTransportError({ code: result.error?.code || 'internal' })
          }
          setInitialLoading(false)
        }
        if (manual) setRefreshing(false)
      }, [connection, sessionId])

      useEffect(() => {
        mounted.current = true
        return () => {
          mounted.current = false
          sequence.current += 1
        }
      }, [request])

      useEffect(() => {
        // Never show one session's estimate while another session's request is pending.
        sequence.current += 1
        setCost(null)
        setTransportError(null)
        setInitialLoading(true)
        setRefreshing(false)
      }, [sessionId])

      useEffect(() => {
        void request(false)
      }, [request, signalKey])

      const refresh = useCallback(() => request(true), [request])
      return { cost, transportError, initialLoading, refreshing, refresh }
    }

    function readPerformanceUsage(form) {
      try {
        return form?.getSnapshot?.().value?.performanceUsage === 'compact' ? 'compact' : 'detailed'
      } catch {
        return 'detailed'
      }
    }

    function usePerformanceUsageMode(form) {
      const [mode, setMode] = useState(() => readPerformanceUsage(form))
      useEffect(() => {
        if (form === undefined || typeof form.subscribe !== 'function') return undefined
        const update = () => {
          const next = readPerformanceUsage(form)
          setMode(previous => previous === next ? previous : next)
        }
        update()
        return form.subscribe(update)
      }, [form])
      return mode
    }

    function validCompactMode(value) {
      return typeof value === 'string' && COMPACT_MODE_KEYS.includes(value) ? value : DEFAULT_COMPACT_MODE
    }

    function OpenCodeUsagePill({ t, sessionId, useProjection }) {
      const tokenUsage = useProjection('tokenUsage')
      const dshPerformanceMode = usePerformanceUsageMode(chatSettings)
      const usageSignal = tokenUsage === undefined || tokenUsage === null
        ? 'pending'
        : [
            tokenUsage.uncachedInputTokens ?? 0,
            tokenUsage.outputTokens ?? 0,
            tokenUsage.cacheReadTokens ?? 0,
            tokenUsage.cacheWriteTokens ?? 0,
          ].join(':')
      const { snapshot, transportError, initialLoading, refreshing, refresh } = useUsage(connection)
      const {
        cost,
        transportError: costTransportError,
        initialLoading: costInitialLoading,
        refreshing: costRefreshing,
        refresh: refreshCost,
      } = useSessionCost(connection, sessionId, `${usageSignal}|${snapshot?.fetchedAt ?? 'initial'}`)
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
      const showSessionCost = snapshot?.showSessionCost !== false
      const rawPrecision = snapshot?.costPrecision
      const costPrecision = Number.isInteger(rawPrecision) && rawPrecision >= MIN_COST_PRECISION && rawPrecision <= MAX_COST_PRECISION
        ? rawPrecision
        : DEFAULT_COST_PRECISION
      const plan = typeof snapshot?.plan === 'string' && PLAN_KEYS.includes(snapshot.plan) ? snapshot.plan : DEFAULT_PLAN
      const compactMode = validCompactMode(snapshot?.compactMode)
      const compact = compactMode === 'on' || (compactMode === 'dsh' && dshPerformanceMode === 'compact')
      const allPeriods = PERIOD_KEYS

      const effectiveError = transportError || snapshot?.error || null
      const credentialRef = typeof snapshot?.credentialRef === 'string' ? snapshot.credentialRef : DEFAULT_CREDENTIAL_REF
      const usage = effectiveError === null && snapshot !== null ? snapshot.usage : null
      const ready = usage !== null && usage !== undefined
      const loading = !ready && effectiveError === null && (initialLoading || snapshot === null)
      const copy = effectiveError === null ? null : errorCopy(t, effectiveError, credentialRef)
      const effectiveCost = costTransportError === null ? cost : { status: 'unavailable', reason: costTransportError.code }
      const costReady = effectiveCost?.status === 'ok' && formatUsd(effectiveCost.amountUsd, costPrecision) !== null
      const costLoading = effectiveCost === null && costInitialLoading
      const costDisplay = costReady ? formatUsd(effectiveCost.amountUsd, costPrecision) : null
      const busy = refreshing || costRefreshing
      const refreshAll = () => {
        void refresh()
        void refreshCost()
      }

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
      }, [open, ready, busy, effectiveError])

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

      const baseSummary = t('summary.base')
      const hint = t('summary.hint')
      const ariaParts = []
      if (costReady) ariaParts.push(t('summary.sessionCost', { amount: costDisplay }))
      else if (effectiveCost !== null) ariaParts.push(t('cost.session') + ': ' + costNote(t, effectiveCost))
      else ariaParts.push(t('cost.session') + ': ' + t('cost.loading'))
      if (ready) {
        for (const period of allPeriods) {
          const meter = usage[period]
          if (meter === undefined) continue
          ariaParts.push(t('summary.reading', {
            label: t('limit.' + period),
            percent: formatPercent(meter.percent),
          }) + (toneFor(meter) === 'limit' ? ' (' + t('limitReached') + ')' : '') + '.')
        }
      } else if (copy !== null) {
        ariaParts.push(copy.title + '.', copy.body)
      } else {
        ariaParts.push(t('checking'))
      }
      const ariaLabel = [baseSummary, ...ariaParts, hint].join(' ')

      // Compact mode chooses the status text presentation: DSH settings
      // delegates to Performance & usage, On forces compact, and Off forces
      // detailed. The details panel stays fully labeled in either mode.
      const readings = []
      if (!compact) readings.push(h('span', { key: 'brand', className: 'ocu-brand' }, t('brand')))
      if (showSessionCost) {
        if (costReady) {
          const children = compact
            ? [h('span', { key: 'value', className: 'ocu-value' }, costDisplay.replace(/^\$/, ''))]
            : [t('label.sessionCost') + ' ', h('span', { key: 'value', className: 'ocu-value' }, costDisplay)]
          readings.push(h('span', { key: 'cost', className: 'ocu-reading' }, children))
        } else if (!costLoading) {
          const children = compact
            ? [h('span', { key: 'value', className: 'ocu-value' }, '—')]
            : [t('label.sessionCost') + ' ', h('span', { key: 'value', className: 'ocu-value' }, '—')]
          readings.push(h('span', { key: 'cost', className: 'ocu-reading' }, children))
        }
      }
      if (ready) {
        for (const period of periods) {
          const meter = usage[period]
          if (meter === undefined) continue
          const tone = toneFor(meter)
          const reading = []
          if (!compact) reading.push(t('label.' + period) + ' ')
          reading.push(h('span', { key: 'value', className: 'ocu-value' }, formatPercent(meter.percent) + '%'))
          if (!compact && tone === 'limit') {
            reading.push(h('span', { key: 'limit', className: 'ocu-limit-note' }, ' (' + t('limitReached') + ')'))
          }
          readings.push(h('span', { key: period, className: 'ocu-reading' }, reading))
        }
      }
      if (effectiveError !== null && periods.length > 0) {
        readings.push(h('span', { key: 'usage-state', className: 'ocu-state' }, copy?.short ?? t('errorShort.unavailable')))
      }
      if (readings.length === (compact ? 0 : 1)) {
        let pendingLabel = t('checking')
        if (costLoading && showSessionCost) pendingLabel = t('cost.loading')
        else if (loading) pendingLabel = t('checking')
        else if (copy !== null) pendingLabel = copy.short
        readings.push(h('span', { key: 'state', className: 'ocu-state' }, pendingLabel))
      }
      const label = []
      for (let index = 0; index < readings.length; index++) {
        if (index > 0) label.push(h('span', { key: 'sep-' + index, className: 'ocu-sep', 'aria-hidden': 'true' }, '·'))
        label.push(readings[index])
      }

      let panel = null
      if (open) {
        const costPending = effectiveCost === null || costLoading
        const costValue = costReady ? costDisplay : costPending ? '…' : '—'
        const costMessage = costReady
          ? costNote(t, effectiveCost)
          : costPending ? t('cost.loading') : costNote(t, effectiveCost)
        const costBlock = h('div', { className: 'ocu-cost' },
          h('div', { className: 'ocu-cost-head' },
            h('span', { className: 'ocu-cost-label' }, t('cost.session')),
            h('span', { className: 'ocu-cost-value' }, costValue)),
          h('div', { className: 'ocu-cost-note' }, costMessage))
        let usageBody
        if (ready) {
          usageBody = h(React.Fragment, null,
            h('div', { className: 'ocu-meters' }, allPeriods.map(period => {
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
                'aria-disabled': busy || transportError !== null ? 'true' : undefined,
                onClick: () => { if (!busy && transportError === null) refreshAll() },
              }, busy ? t('refreshing') : t('refresh'))))
        } else if (copy !== null) {
          usageBody = h('div', { className: 'ocu-error', role: 'alert' },
            h('div', { className: 'ocu-error-title' }, copy.title),
            h('p', { className: 'ocu-error-body' }, copy.body),
            h('button', {
              ref: refreshButtonRef,
              type: 'button', className: 'ocu-btn ocu-btn-secondary ocu-btn-small',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { if (!busy) refreshAll() },
            }, busy ? t('refreshing') : t('retry')))
        } else {
          usageBody = h('div', { className: 'ocu-panel-message', role: 'status' }, t('checking'))
        }
        panel = createPortal(h('div', {
          id: dialogId, ref: panelRef, role: 'dialog', 'aria-label': t('title'), 'aria-busy': busy || undefined,
          className: 'ocu-panel', tabIndex: -1,
          style: {
            left: position === null ? 0 : position.left,
            top: position === null ? 0 : position.top,
            visibility: position !== null && position.ready ? 'visible' : 'hidden',
          },
        },
        h('div', { className: 'ocu-panel-head' },
          h('span', { className: 'ocu-panel-title' }, h('span', null, t('title'))),
          ready ? h('span', { className: 'ocu-badge' }, t('plan.' + plan)) : null),
        h('div', { className: 'ocu-panel-rule', 'aria-hidden': 'true' }),
        costBlock,
        usageBody), document.body)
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
          }, h(DollarIcon), h('span', { className: 'ocu-label' }, label))),
        panel)
    }

    const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

    function samePeriods(left, right) {
      return left.length === right.length && left.every((value, index) => value === right[index])
    }

    function canonicalKeys(keys) {
      return DISPLAY_KEYS.filter(key => keys.includes(key))
    }

    function canonicalSelection(value) {
      if (value === null || typeof value !== 'object') return []
      const selected = []
      if (value.showSessionCost !== false) selected.push('sessionCost')
      if (Array.isArray(value.periods)) {
        for (const period of PERIOD_KEYS) if (value.periods.includes(period)) selected.push(period)
      }
      return selected
    }

    function selectionConfig(selection) {
      return {
        showSessionCost: selection.includes('sessionCost'),
        periods: PERIOD_KEYS.filter(key => selection.includes(key)),
      }
    }

    function validPrecision(value) {
      return Number.isInteger(value) && value >= MIN_COST_PRECISION && value <= MAX_COST_PRECISION ? value : null
    }

    function parsePrecisionText(text) {
      if (typeof text !== 'string' || text.trim() === '') return null
      return validPrecision(Number(text))
    }

    function validPlan(value) {
      return typeof value === 'string' && PLAN_KEYS.includes(value) ? value : DEFAULT_PLAN
    }

    function OpenCodeUsageForm({ t }) {
      const [state, setState] = useState({
        phase: 'loading',
        saved: [],
        draft: [],
        savedPrecision: DEFAULT_COST_PRECISION,
        draftPrecision: String(DEFAULT_COST_PRECISION),
        savedPlan: DEFAULT_PLAN,
        draftPlan: DEFAULT_PLAN,
        savedCompactMode: DEFAULT_COMPACT_MODE,
        draftCompactMode: DEFAULT_COMPACT_MODE,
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
          const selection = canonicalSelection(value)
          if (selection.length === 0) throw new Error('The plugin returned no selected readings.')
          const precision = validPrecision(value.costPrecision) ?? DEFAULT_COST_PRECISION
          const plan = validPlan(value.plan)
          const compactMode = validCompactMode(value.compactMode)
          setState({
            phase: 'ready',
            saved: selection,
            draft: selection,
            savedPrecision: precision,
            draftPrecision: String(precision),
            savedPlan: plan,
            draftPlan: plan,
            savedCompactMode: compactMode,
            draftCompactMode: compactMode,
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

      const draftPrecisionNumber = parsePrecisionText(state.draftPrecision)
      const dirty = state.phase === 'ready' && (
        !samePeriods(state.saved, state.draft)
        || draftPrecisionNumber !== state.savedPrecision
        || state.draftPlan !== state.savedPlan
        || state.draftCompactMode !== state.savedCompactMode
      )
      const canSave = dirty && state.draft.length > 0 && draftPrecisionNumber !== null && !state.saving

      const toggle = useCallback(key => {
        setState(previous => {
          if (previous.phase !== 'ready' || previous.saving) return previous
          const draft = previous.draft.includes(key)
            ? previous.draft.filter(value => value !== key)
            : canonicalKeys([...previous.draft, key])
          return { ...previous, draft, notice: null, error: null }
        })
      }, [])

      const changePrecision = useCallback(value => {
        setState(previous => previous.phase !== 'ready' || previous.saving
          ? previous
          : { ...previous, draftPrecision: value, notice: null, error: null })
      }, [])

      const changePlan = useCallback(value => {
        const plan = validPlan(value)
        setState(previous => previous.phase !== 'ready' || previous.saving
          ? previous
          : { ...previous, draftPlan: plan, notice: null, error: null })
      }, [])

      const changeCompactMode = useCallback(value => {
        const compactMode = validCompactMode(value)
        setState(previous => previous.phase !== 'ready' || previous.saving
          ? previous
          : { ...previous, draftCompactMode: compactMode, notice: null, error: null })
      }, [])

      const reset = useCallback(() => {
        setState(previous => previous.phase === 'ready' && !previous.saving
          ? {
              ...previous,
              draft: [...previous.saved],
              draftPrecision: String(previous.savedPrecision),
              draftPlan: previous.savedPlan,
              draftCompactMode: previous.savedCompactMode,
              notice: null,
              error: null,
            }
          : previous)
      }, [])

      const save = useCallback(async () => {
        if (!canSave) return
        const desired = canonicalKeys(state.draft)
        const desiredPrecision = draftPrecisionNumber
        const desiredPlan = validPlan(state.draftPlan)
        const desiredCompactMode = validCompactMode(state.draftCompactMode)
        setState(previous => ({ ...previous, saving: true, notice: null, error: null }))
        let saved = false
        let failure = null
        try {
          const result = await connection.rpc.call(CHANNEL, 'saveSettings', {
            ...selectionConfig(desired),
            costPrecision: desiredPrecision,
            plan: desiredPlan,
            compactMode: desiredCompactMode,
          })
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
              if (current.ok && samePeriods(canonicalSelection(current.value), desired)
                && current.value?.costPrecision === desiredPrecision
                && current.value?.plan === desiredPlan
                && current.value?.compactMode === desiredCompactMode) {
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
          ? {
              ...previous,
              saved: desired,
              draft: desired,
              savedPrecision: desiredPrecision,
              draftPrecision: String(desiredPrecision),
              savedPlan: desiredPlan,
              draftPlan: desiredPlan,
              savedCompactMode: desiredCompactMode,
              draftCompactMode: desiredCompactMode,
              saving: false,
              notice: 'saved',
              error: null,
            }
          : { ...previous, saving: false, notice: null, error: failure || 'The settings were not saved.' })
      }, [canSave, connection, draftPrecisionNumber, state.draft, state.draftPlan, state.draftCompactMode])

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
                h('div', { className: 'ocu-options' }, DISPLAY_KEYS.map(key => {
                  const id = 'ocu-reading-' + key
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
                    h('span', { className: 'ocu-option-title' }, key === 'sessionCost' ? t('cost.session') : t('limit.' + key)),
                    h('span', { id: id + '-desc', className: 'ocu-option-desc' }, t('settings.' + key + '.desc'))))
                }))),
              h('div', { className: 'ocu-precision' },
                h('div', { className: 'ocu-precision-text' },
                  h('label', { htmlFor: 'ocu-cost-precision', className: 'ocu-option-title' }, t('settings.precision.title')),
                  h('span', { id: 'ocu-cost-precision-desc', className: 'ocu-option-desc' }, t('settings.precision.desc'))),
                h('input', {
                  id: 'ocu-cost-precision',
                  type: 'number',
                  inputMode: 'numeric',
                  min: MIN_COST_PRECISION,
                  max: MAX_COST_PRECISION,
                  step: 1,
                  className: 'ocu-precision-input',
                  value: state.draftPrecision,
                  disabled: saving,
                  'aria-invalid': draftPrecisionNumber === null ? true : undefined,
                  'aria-describedby': 'ocu-cost-precision-desc' + (draftPrecisionNumber === null ? ' ocu-cost-precision-error' : ''),
                  onChange: event => changePrecision(event.target.value),
                })),
              h('div', { className: 'ocu-precision' },
                h('div', { className: 'ocu-precision-text' },
                  h('label', { htmlFor: 'ocu-compact-mode', className: 'ocu-option-title' }, t('settings.compactMode.title')),
                  h('span', { id: 'ocu-compact-mode-desc', className: 'ocu-option-desc' }, t('settings.compactMode.desc'))),
                h('select', {
                  id: 'ocu-compact-mode',
                  className: 'ocu-select',
                  value: state.draftCompactMode,
                  disabled: saving,
                  'aria-describedby': 'ocu-compact-mode-desc',
                  onChange: event => changeCompactMode(event.target.value),
                }, COMPACT_MODE_KEYS.map(key => h('option', { key, value: key }, t('compactMode.' + key))))),
              h('div', { className: 'ocu-precision' },
                h('div', { className: 'ocu-precision-text' },
                  h('label', { htmlFor: 'ocu-subscription-plan', className: 'ocu-option-title' }, t('settings.plan.title')),
                  h('span', { id: 'ocu-subscription-plan-desc', className: 'ocu-option-desc' }, t('settings.plan.desc'))),
                h('select', {
                  id: 'ocu-subscription-plan',
                  className: 'ocu-select',
                  value: state.draftPlan,
                  disabled: saving,
                  'aria-describedby': 'ocu-subscription-plan-desc',
                  onChange: event => changePlan(event.target.value),
                }, PLAN_KEYS.map(key => h('option', { key, value: key }, t('plan.' + key))))),
              state.draft.length === 0
                ? h('div', { className: 'ocu-validation', role: 'alert' }, t('settings.empty'))
                : null,
              draftPrecisionNumber === null
                ? h('div', { id: 'ocu-cost-precision-error', className: 'ocu-validation', role: 'alert' }, t('settings.precision.invalid'))
                : null,
              h('div', { className: 'ocu-hint' }, h('span', null, t('settings.hint', { credential: state.credentialRef }))),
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
    let chatSettings

    return {
      inject: ['slots', 'connection', 'locale'],
      apply(ctx) {
        connection = ctx.connection ?? ctx.get('connection')
        if (connection === undefined) throw new Error('opencode-usage: the Client connection service is unavailable')
        try {
          const configForms = ctx.get('configForms')
          chatSettings = typeof configForms?.get === 'function' ? configForms.get('ui-chat') : undefined
        } catch {
          chatSettings = undefined
        }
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
