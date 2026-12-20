# OpenCode usage

Shows OpenCode Go usage windows and an estimated conversation cost in DeepSeek Harness's built-in stats line, beside the Activity and token-usage readings beneath the composer. The status reading is led by an original dollar-sign icon.

With every reading enabled, detailed status text, and the default two-digit cost precision, it looks like:

```text
OpenCode · Cost $0.59 · 5h 7% · Weekly 29% · Monthly 14%
```

By default, **Compact mode** is set to **DSH settings**, so the plugin follows DSH's **Performance & usage** preference. When that preference is **Compact**, the plugin hides the OpenCode name and every status label. It also removes the dollar sign from the cost value, leaving the leading dollar-sign icon and values only:

```text
0.59 · 7% · 29% · 14%
```

The cost is an estimate in USD; the percentage figures are your actual OpenCode Go limits. All values change with usage.

## Status text and the details panel

Select the dollar-sign reading to open the details panel. It **always shows Session cost and all three usage windows**, each with its label, progress and reset countdown, plus when usage was last refreshed. Its header badge reflects your configured **Subscription plan**: `Go`, `Go Plus`, or `Go Teams`. The details panel stays fully labeled in every Compact mode. Use **Refresh** there to check usage and pricing again immediately.

The checkboxes in settings only control the status text:

- **Session cost** — shown first as `Cost $…`.
- **5-hour limit** — shown as `5h …%`.
- **Weekly limit** — shown as `Weekly …%`.
- **Monthly limit** — shown as `Monthly …%`.

In compact mode, the `OpenCode` name and those status labels disappear and only the selected values remain (`0.59`, `7%`, `29%`, `14%`). The compact cost has no `$`, even when Session cost is selected; the leading icon still identifies the reading. Hiding a reading never removes it from the details panel. At least one reading must stay enabled in the status text.

With the default **DSH settings** choice, the plugin reads the existing `ui-chat` setting through DSH's Client `configForms` service, follows changes live, and never changes your Performance & usage preference. Choosing **On** always uses compact text; **Off** always uses detailed text. Those overrides apply only to this plugin's stats text and never change DSH's own setting.

## Settings

Open **Plugins → OpenCode usage → Configure** and turn readings on or off, edit **Cost precision**, choose **Compact mode**, or choose your **Subscription plan** for the details badge. Changes are saved to this bundle's row in the profile configuration.

The same values can be edited directly:

```yaml
- id: opencode-usage
  config:
    showSessionCost: true
    costPrecision: 2
    compactMode: dsh
    plan: go
    periods:
      - rolling
      - weekly
      - monthly
    credentialRef: OPENCODE_API_KEY
```

- `showSessionCost` defaults to `true`, including for existing configurations that predate the option.
- `costPrecision` is the number of decimal places shown for USD Session cost, from `0` through `6`. It defaults to `2`, so an estimate of `0.59` dollars is shown in detailed text and the details panel as `$0.59`, and as `0.59` in Compact text. Precision `4` shows `$0.5819` in detailed text and details (`0.5819` in Compact), and precision `0` rounds to whole dollars.
- `compactMode` controls the stats text. `dsh` (default) follows DSH's Performance & usage setting live, `on` always uses compact text, and `off` always uses detailed text. Compact text hides the OpenCode name, all status labels, and the dollar sign on Cost; detailed text keeps them. This option never changes DSH's own setting or the details panel. In YAML, quote `on` and `off` as strings if editing by hand.
- `plan` selects the badge shown in the details-panel header once usage is available: `go` (default) shows `Go`, `go-plus` shows `Go Plus`, and `go-teams` shows `Go Teams`. It is a display setting only and does not change readings, cost rates, limits, or billing. OpenCode's Go usage response reports only the usage meters, and its public model catalog lists limits for every tier rather than the caller's tier, so the plugin cannot detect the subscription plan automatically. Choose the plan you subscribe to in Configure.
- `rolling` is the 5-hour window. Entries in `periods` are shown in the order 5-hour, weekly, monthly, regardless of their order in configuration.
- `periods: []` is valid when `showSessionCost` is `true`, giving a cost-only status text. Disabling every reading is rejected.

## Session cost estimate

DSH records exact provider token counts for each finalized model call, but it does not persist a provider-invoiced dollar amount. This plugin estimates cost on the Host from those counts:

1. It sums uncached input, cache-read, cache-write, and output tokens from `assistant/message` events in the current session and every local DSH subagent descendant that belongs to its subagent tree. Reasoning tokens are already included in output and are not charged twice. Inherited history copied into a forked session is excluded because those calls were already counted in its parent.
2. It prices calls whose provider is `opencode-go` using the matching model's public rates from `https://opencode.ai/inference/go/v1/models`. Rates are USD per million tokens. Context-length overrides and catalog UTC peak multipliers are applied, with catalog prices cached for six hours.
3. When several cache-write tiers exist, DSH does not record which tier applied, so the shortest listed tier is used. Time multipliers use the finalized assistant message's timestamp, which can differ slightly from request start around a boundary.

The result is an **estimate**, not an invoice or a deduction from your OpenCode Go allowance. **Parent sessions include their local DSH subagents recursively.** A subagent's own reading totals itself and its descendants, not its parent or siblings; unrelated sessions are excluded. The Host discovers the tree through DSH's `subagents.listDescendants()` catalogs and reads cold child logs through `sessionQuery`, so completed children still count.

Cost currently covers `opencode-go` calls only. If any included session contains calls from another provider or an unknown model, the reading displays `Cost —` instead of showing a misleading partial total. External provider-managed subagents such as ACP, Codex, or Claude Code executions do not record their token usage in DSH sessions and are not included. If a subagent session or branch cannot be read, cost is reported as unavailable rather than silently undercounting. Exact provider-reported cost, when available, may differ.

Session cost updates when DSH's conversation token-usage projection changes and on each periodic usage refresh, so background subagents are picked up without restarting. Use **Refresh** in the details panel to recompute immediately. The details panel reports how many model calls and sessions contributed; when subagents are included it says so explicitly. With no billable calls it shows zero at the configured precision, `$0.00` by default.

## Credentials and privacy

- The plugin reads the credential reference in `credentialRef`, which defaults to `OPENCODE_API_KEY` — the reference DSH's own OpenCode Go provider setup uses. Store the key in DSH credentials; do not put the key itself in this plugin's configuration.
- The Host half calls OpenCode's Go usage and model-catalog endpoints with that key. The value never enters a configuration file, Client snapshot, or UI label. The browser receives percentages, statuses, reset timestamps, the numeric cost estimate, its call count and session count, locally selected display settings, and stable error codes. Upstream error bodies and internal exception details stay on the Host.
- Token counts from the current session and its local subagent logs are read only for pricing on the Host. Session content is never sent to OpenCode or returned to the Client by this plugin.
- An active OpenCode Go subscription (Go, Go Plus, or Go Teams) is required for usage. The plugin does not query Console credit balance or non-Go providers.
- Usage refreshes once a minute while the conversation is visible. The Host caches a successful usage response for up to 30 seconds and successful pricing for six hours.

## Troubleshooting

Select the reading for full status in the details panel.

- **Usage unavailable** — **Not connected** means the configured credential reference has no value. **API key rejected** means OpenCode returned HTTP 401. **Go plan required** means OpenCode refused the key for Go usage (HTTP 403). Temporary network failures retry on the next refresh or **Try again**.
- **Cost — / Session cost unavailable** — the details panel explains whether pricing could not be fetched, the session or a subagent branch was not readable, or an included session used a non-Go or unknown model. Cost currently covers `opencode-go` calls only; external provider-managed subagents are outside DSH token accounting.

To stop the plugin entirely, disable the OpenCode usage row or bundle in **Plugins**.

## License

[MIT](LICENSE) © 2026 Linh Nguyen
