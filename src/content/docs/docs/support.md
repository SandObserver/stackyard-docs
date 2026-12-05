---
title: Get help with Stackyard
description: Where to get help, how to read the logs, and how to file a bug report that gets fixed.
next: false
---

For a problem you are trying to solve yourself, start with [Troubleshooting](/docs/troubleshooting/). This page is about getting help from a person.

## Where to ask

| What | Where |
| --- | --- |
| Bug reports and feature requests | [GitHub issues](https://github.com/SandObserver/stackyard/issues) |
| Questions and setup help | A [GitHub issue](https://github.com/SandObserver/stackyard/issues/new/choose) using the **Question** form |
| Suspected security vulnerability | Privately, never a public issue. See [Security policy](/docs/security-policy/). |

Search the existing issues first. Most setup questions have been asked already.

## Filing a bug report

A report that includes these is usually fixed without a second round of questions.

- The version. Find it in **About** in the settings.
- How you deployed it, and the image tag you are running.
- What you expected, and what happened instead.
- Steps to reproduce it.
- Logs from around the time of the problem.
- For anything visual, your browser and a screenshot.

Two things worth checking before you file.

Set the browser zoom to 100% first. Layout at any other zoom is not a reliable bug report. See [Not actually broken](/docs/troubleshooting/#not-actually-broken).

Redact secrets before pasting logs or config. Tokens, API keys and internal hostnames are worth removing.

## Reading the logs

The API logs to the container's stdout. nginx logs request errors to stderr and keeps no access log, so both reach the same place:

```sh
docker logs <container-name>
```

With Compose:

```sh
docker compose logs -f
```

In Portainer, open the container and use the **Logs** view.

### What a log line looks like

Every API record is one line:

```text
<ISO-8601 UTC timestamp> <LVL> msg=<message> key=value
```

`LVL` is one of `DBG`, `INF`, `WRN`, `ERR` or `AUD`. `AUD` marks a security-relevant event and is never filtered by the level setting.

A few things that are easy to misread:

- The `error` level and **Errors** in settings show errors only. Use `warn` or **Warnings** to see warnings too.
- A saved **Errors** level from an earlier release becomes **Warnings**.
- The startup banner is not a record. It has no timestamp and no level, and it always prints.
- Secrets are never logged. A value that could carry one, such as the address of a service that failed a connection test, is reduced to its host.
- Lines from nginx, and the process starter's lines that begin `stackyard:`, have their own shapes. They are not Stackyard records.
- A value in the environment that Stackyard cannot use is named in a `WRN` line at start, for example `LOG_LEVEL is not debug, info, warn or error`.

The format is logfmt. Anything shipping to Loki or Grafana parses it with `| logfmt` and no custom rules.

To change how much is logged, set **Logging Level** in **General**, or set `LOG_LEVEL`. `LOG_LEVEL` wins when both are set. See [Environment variables](/docs/installation/docker/#environment-variables).

### Find the line for one failed request

Every API answer has an `X-Request-Id` header. An error answer, and a failed connection test, also carry the same id as `requestId`. The log line for that failure has it as `request=`:

```text
2026-11-25T18:04:12.511Z ERR msg="request failed" request=3f9a1c07 method=POST path=/api/widget-options kind=network code=network status=502 error="connect ECONNREFUSED 172.18.0.4:8080"
```

Search the log for the id to find the line. Include it in a bug report.

## Supporting Stackyard

- Like it? Tell someone about it.
- Found a bug, or have an idea? [Open an issue](https://github.com/SandObserver/stackyard/issues).
- Want to buy me a coffee? [buymeacoffee.com/sandobserver](https://buymeacoffee.com/sandobserver)
