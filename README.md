# SOC Desk

An Obsidian plugin for daily security operations work. It works on notes in your vault. Desktop only.

| Screen | What it does |
| --- | --- |
| Board | Case notes as a Kanban board with severity, alert type, progress and SLA clocks. |
| Tasks | A second board for tasks, requests and goals. |
| Handover | A two-column handover table, typed in place and copied as a table for Teams. |
| Lookup | Checks IPs, domains, URLs, hashes and email addresses and gives one score with its reasons. |
| Intel | Reads daily threat hunt notes, one at a time or as a tracker table. |
| Phishing | Takes one `.eml` file apart: sender, authentication, links, attachments, route and headers. |

## Network use and accounts

Nothing is sent until you press **Look up**. Then the indicator, and only the indicator, is sent to the services you have added a key for:

- VirusTotal (`virustotal.com`)
- AbuseIPDB (`abuseipdb.com`)
- abuse.ch ThreatFox and URLhaus (`threatfox-api.abuse.ch`, `urlhaus-api.abuse.ch`)
- IPQualityScore (`ipqualityscore.com`)
- urlscan.io (`urlscan.io`)

Each needs your own account and API key, and each has its own terms and limits. Keys are kept in Obsidian's secret storage. Add your own domains and addresses under **Settings, SOC Desk** so they are never sent. Private and internal addresses are not sent.

Emails are read on your computer. Nothing in them is loaded or run. The plugin has no telemetry.

If the Responder plugin is installed, SOC Desk reads its settings file once, at first start, to copy the team, columns and SLA times. Its API keys are copied only if you press the button for that. The clipboard is used when you press a copy button or paste a handover.

## Make it yours

In **Settings, SOC Desk** you can change:

- Your name and team.
- Board columns: add, rename, reorder, remove, and pick which count as finished.
- Progress step names, verdicts and email types.
- Your own alert types, with an icon, colour, tag and title words.
- Alert type and severity colours.
- Which screens show.
- Folders, SLA times, lookup sources and your own domains.

## Limits of the phishing checks

The checks help an analyst and do not replace one. Look-alike domains are not detected, a forged second `Authentication-Results` header can supply a missing result, and links inside HTML attachments are not listed.

## Setting up

Folders for cases, handovers, hunt notes, emails and tasks are set under **Settings, SOC Desk**. Cases are notes with the property `pm-task: true`, the format used by the Responder plugin.

## Credits

Email, attachment and indicator reading comes from Responder (MIT), and the icons from Phosphor (MIT). See [THIRD-PARTY.md](THIRD-PARTY.md).

## Building

```
npm install
npm run check
npm run build
```
