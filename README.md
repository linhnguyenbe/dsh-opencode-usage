# OpenCode usage

Shows your OpenCode Go usage in DeepSeek Harness's built-in conversation stats line, beside the Activity and token-usage readings beneath the composer.

The reading looks like:

```text
OpenCode 5h 30% · Weekly 50% · Monthly 25%
```

Select the reading to see each limit's progress and reset countdown, plus when the figures were last refreshed. Use **Refresh** there to check again immediately.

## Configure which limits appear

Open **Plugins → OpenCode usage → Configure** and turn the 5-hour, weekly, and monthly limits on or off. At least one must remain on. Changes are saved to this bundle's row in the profile configuration.

The same values can be edited directly if you prefer:

```yaml
- id: opencode-usage
  config:
    periods:
      - rolling
      - weekly
    credentialRef: OPENCODE_API_KEY
```

`rolling` is the 5-hour window. Entries in `periods` are shown in the order 5-hour, weekly, monthly, regardless of their order in configuration.

## Credentials and privacy

- The plugin reads the credential reference in `credentialRef`, which defaults to `OPENCODE_API_KEY` — the reference DSH's own OpenCode Go provider setup uses. Store the key in DSH credentials; do not put the key itself in this plugin's configuration.
- The Host half calls `https://opencode.ai/inference/go/v1/usage` with that key. The value never enters a configuration file, Client snapshot, or UI label. The browser only receives percentages, statuses, reset timestamps, and stable error codes. Upstream error bodies and internal exception details stay on the Host.
- An active OpenCode Go subscription (Go, Go Plus, or Go Teams) is required. The endpoint reports the rolling 5-hour, weekly, and monthly meters. The plugin does not query Console credit balance or non-Go providers.
- Readings refresh once a minute while the conversation is visible. The Host caches a successful response for up to 30 seconds so remounting the conversation does not send a redundant request.

## Troubleshooting

Select the reading to see why it is unavailable. **Not connected** means the configured credential reference has no value. **API key rejected** means OpenCode returned HTTP 401. **Go plan required** means OpenCode refused the key for Go usage (HTTP 403). Temporary network failures are retried on the next refresh or when you select **Try again**.

To stop the reading entirely, disable the OpenCode usage row or bundle in **Plugins**. Turning all three windows off is not supported because it would leave the plugin running with nothing to show.

## License

[MIT](LICENSE) © 2026 Linh Nguyen
