---
id: metrics
title: Prometheus metrics
sidebar_position: 5
---

# Prometheus metrics

The OpsiMate server exposes a Prometheus endpoint with its own `opsimate_*` metrics plus the standard Node.js and process metrics. This page covers how to reach it, how to scrape it, and what each metric means.

## Endpoint and access

- **Path:** `GET /metrics` on the backend (port `3001` in the Compose file). It is not under `/api/v1` and does not use the login or the API token.
- **`METRICS_TOKEN` unset (or empty):** the endpoint is open to anyone who can reach the port.
- **`METRICS_TOKEN` set:** the request must send exactly `Authorization: Bearer <token>`. Anything else (no header, a wrong token, a different scheme) gets HTTP `401` with the plain-text body `unauthorized`.
- **Worker mode:** only the server process serves `/metrics`. A process started in worker mode runs background jobs only and has no endpoint.

## Scraping with Prometheus

Point a scrape job at the backend, with the bearer token when `METRICS_TOKEN` is set:

```yaml
scrape_configs:
  - job_name: opsimate
    metrics_path: /metrics
    authorization:
      type: Bearer
      credentials: <your METRICS_TOKEN>
    static_configs:
      - targets: ['opsimate-backend:3001']
```

Use `credentials_file` instead of `credentials` to keep the token out of the config file. When `METRICS_TOKEN` is unset, leave out the `authorization` block.

The target above works when Prometheus runs inside the same Compose network. If it runs anywhere else, replace `opsimate-backend` with a host Prometheus can reach - the machine running OpsiMate, or the backend's IP - and keep port `3001`.

## OpsiMate metrics

There are 19 `opsimate_*` metrics.

### Gauges

| Metric | Labels | Meaning |
| --- | --- | --- |
| `opsimate_alerts` | `state` = `firing`, `silenced`, `resolved` | Current number of alerts in each state. All three are always reported, even at 0. |
| `opsimate_alerts_by_severity` | `state`, `severity` = `critical`, `warning`, `info` (`unknown` if none is stored) | The same counts split by severity. Only combinations that exist are reported. |
| `opsimate_firing_alerts_unassigned` | — | Firing alerts with no owner. |
| `opsimate_firing_alerts_unread` | — | Firing alerts nobody has opened yet. |
| `opsimate_oldest_firing_alert_age_seconds` | — | Age of the oldest firing alert, 0 when nothing is firing. |
| `opsimate_resources` | `kind` = `users`, `integrations`, `dashboards`, `enrichment_rules`, `mute_policies`, `actions`, `oncall_teams` | How many of each are configured. |
| `opsimate_event_loop_utilization` | — | Share of time (0-1) the server's event loop was busy since the previous scrape. A sustained 0.7 or more is a sign of pressure on the single-core loop, from requests or from background jobs. Check request latency (`opsimate_http_request_duration_seconds`) next to see whether requests are actually slowed down. |

### Counters

| Metric | Labels | Meaning |
| --- | --- | --- |
| `opsimate_alerts_ingested_total` | `type` (source: `Custom`, `Grafana`, `GCP`, `Datadog`, `UptimeKuma`, `Zabbix`), `severity` | Alerts received from webhooks, new and updated. |
| `opsimate_alerts_resolved_total` | `mode` = `manual`, `auto`, `resolve_only` | Alerts resolved: `manual` by a user, `auto` by the source reporting recovery, `resolve_only` when a source sent a resolve for an alert that wasn't firing in OpsiMate and OpsiMate recorded it straight into Resolved. |
| `opsimate_alerts_silenced_total` | — | Silences applied. |
| `opsimate_alerts_unsilenced_total` | — | Silences ended: manually, by their timer running out, or by the daily silence reset. |
| `opsimate_actions_run_total` | `type` = `slack`, `teams`, `jira`, `http`; `outcome` = `success`, `error`, `sent` | Actions run on alerts. `sent` is an HTTP action set not to wait for a response. |
| `opsimate_callbacks_sent_total` | `event` (callback event, e.g. `silenced`, `resolved`, `action_run`), `outcome` = `success`, `error`, `dropped` | Alert callback deliveries. `error` is counted once, after retries; `dropped` means the callback's queue was full. |
| `opsimate_bulk_actions_total` | `action` = `silence`, `unsilence`, `resolve`, `assignOwner`, `comment` | Bulk requests, one per request whatever its size. |
| `opsimate_bulk_alerts_affected_total` | `action` | Alerts actually changed by bulk requests. |
| `opsimate_alert_comments_cleared_total` | — | Alert comments deleted by the daily reset. |

### Histograms

| Metric | Labels | Meaning |
| --- | --- | --- |
| `opsimate_http_request_duration_seconds` | `method`, `route`, `status_code` | Request duration. `route` is the route pattern (e.g. `/api/v1/alerts/:id/silence`), never the raw URL. Requests that match no route share `route="unmatched"`. |
| `opsimate_ingest_batch_size` | — | Alerts written per ingest batch. Buckets 1, 2, 5, 10, 25, 50, 100, 250, 500. |
| `opsimate_snapshot_compute_duration_seconds` | `list` = `active`, `resolved`, `resolved_archive` | Time to rebuild the full alert list the UI reads. |

:::note There is no `muted` state
"Firing" in these metrics means "not silenced", so `opsimate_alerts{state="firing"}`, `opsimate_firing_alerts_unassigned`, `opsimate_firing_alerts_unread` and `opsimate_oldest_firing_alert_age_seconds` include alerts that a mute policy currently mutes. That is on purpose: muting is worked out when the alert list is read, not stored, so a scrape doesn't evaluate it. The UI shows muted alerts separately, but the metrics never will.
:::

## Node.js and process metrics

`collectDefaultMetrics` is enabled with no prefix, so the endpoint also serves prom-client's standard `process_*` and `nodejs_*` metrics (CPU, memory, open file descriptors, event-loop lag, GC, heap). See [prom-client's default metrics](https://github.com/siimon/prom-client#default-metrics) for the full list.

## Example queries

```promql
# Alerts currently firing
opsimate_alerts{state="firing"}

# Alerts received per second, by source
rate(opsimate_alerts_ingested_total[5m])

# 95th-percentile request latency, by route
histogram_quantile(0.95, sum by (le, route) (rate(opsimate_http_request_duration_seconds_bucket[5m])))
```
