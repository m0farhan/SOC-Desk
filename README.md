# SOC Desk

An Obsidian plugin for daily security operations work. It works on notes in your vault. Desktop only.

| Screen | What it does |
| --- | --- |
| Board | Case notes as a Kanban board with severity, alert type, progress and SLA clocks. |
| Tasks | Your own boards for tasks, requests and goals. Add, rename, colour or delete a board, and move tasks between them. |
| Handover | A two-column handover table, typed in place and copied as a table for Teams. |
| Lookup | Checks IPs, domains, URLs, hashes and email addresses and gives one score with its reasons. |
| Intel | Reads daily threat hunt notes, one at a time or as a tracker table. |
| Phishing | Takes one `.eml` file apart: sender, authentication, links, attachments, route and headers. |

You can also:

- **Right-click an indicator** in a ticket or a note for Defang, Copy defanged, Refang and Decode. Nothing has to be selected.
- **Insert a timeline of events, steps to tick off, or a process tree** from the right-click menu or with a command. It is saved as a plain bullet list below one hidden line. An empty one can be filled from what the note already tells, and labels, people, computers and encoded commands are read from the words. In a process tree, click the icon of a line to say what it is, such as a browser, a script or a registry key, or to mark it as suspicious. What is read is only shown, can be wrong, and is never a verdict. Drag the grip at the end of an event, step or process to move it. The calendar button on an event, and beside each time field of a ticket, picks the date and time.
- **Attach pictures and documents** to a ticket, task or goal: drop them, paste a screenshot, or press Attach. They are kept in an `attachments` folder next to the note.
- **Add tags** to a ticket, task or goal.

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

The checks help an analyst and do not replace one. Look-alike domains are only pointed out for the names you list under **Settings, SOC Desk, Names worth copying**. A pass in an `Authentication-Results` header only counts when the receiving server wrote it, so check the raw headers when a result is missing. Links in attached pages, invitations and PDFs are listed, but archives inside archives are not opened.

## Setting up

Folders for cases, handovers, hunt notes, emails and tasks are set under **Settings, SOC Desk**. They follow when you rename or move a folder in Obsidian. Cases are notes with the property `pm-task: true`, the format used by the Responder plugin.

## Credits

Email, attachment and indicator reading comes from Responder (MIT), and the icons from Phosphor (MIT). See [THIRD-PARTY.md](THIRD-PARTY.md).

## Building

```
npm install
npm run check
npm run build
```
