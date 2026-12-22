# Changelog – Database Doctor

[![Buy me a coffee at ko-fi.com](https://storage.ko-fi.com/cdn/kofi3.png?v=6)](https://ko-fi.com/clahen86)

Like it? A coffee helps me keep making it – thank you! ☕

Newest first. Each version lists what changed since the one before.

## 0.18.0 – 2026-12-22
- New Disk tab: how full the disk is and what takes the room - Home Assistant, each app, backups and media
- Growth warnings: when the system or an app has grown a lot in two weeks, with a button to restart that app (it frees what it held on to)
- Backups: which are only on this machine, keep the newest few and delete old manual ones with one tap
- Junk: old text-to-speech files and old logs, cleared with one tap

## 0.17.2 – 2026-12-20
- Fix: a clean-up could stay "cleaning up" for up to two days. Busy sensors go on writing while the recorder works, so the count never reached the goal. The rows written since the start are now counted in, and a clean-up with no fewer rows for 2 hours is done

## 0.17.1 – 2026-12-19
- "Get help" reports now include the Home Assistant version and what Database Doctor has done the last weeks (kinds and numbers only, never names), so questions can be answered
- Fixing a statistics warning is now shown under recent actions

## 0.17.0 – 2026-12-19
- Recommendations: how many days to keep a busy sensor from what your graphs show, a forgotten "Never touch", and fewer days for everything when nothing reads that far back (the YAML line to copy)
- Programs that may read the history from outside Home Assistant (a long-lived token in use, Grafana) are named before you clean up
- What makes the backup big: the database and the biggest folders, with what each is
- Energy Pilot's and Heat Pilot's settings no longer keep a sensor's old history: they read the hourly statistics

## 0.16.0 – 2026-12-19
- Bring history back: from a database that broke, a backup, or the old database after a move - the hourly statistics behind long graphs and the energy dashboard, only hours that are missing, with meters joined without a jump. A backup is taken first
- A clean-up that is stuck is found by the health check, and "Clean up now" starts Home Assistant's own clean-up again
- Move the database: the steps from SQLite to MariaDB and back, with the lines to copy
- The small "Support" line is now at the bottom of the overview instead of under Help

## 0.15.3 – 2026-12-18
- Bugfix

## 0.15.2 – 2026-12-12

- Wrong numbers in Energy: an appliance that is idle and then uses 1–2 kWh in an hour now and then (a washing machine, a dishwasher) is no longer flagged. An hour counts as wrong only when it's a one-off – real errors, like a meter jumping by its whole total, are still found

## 0.15.1 – 2026-12-12

- Growth and "disk full in" are counted only from the last clean-up. A reading taken while the database was being repacked could say 14 GB for a 2.6 GB database, and the card then showed 20 GB a day. Readings during a clean-up are skipped, a one-off jump is ignored, and a wrong reading already saved is left out

## 0.15.0 – 2026-11-29

- Checked again right before anything is removed: an entity that came back, is used now or was marked "Never touch" since the list was shown is left alone – and the app says how many
- A clean-up that goes on after a restart checks each entity again, and keeps the days it promised (counted from when you started it, not from the restart)
- Nothing the Energy dashboard refers to is removed – also its power and battery level statistics; when its settings can't be read, no statistics are removed at all
- "Backup first" stops if your automatic backups leave out the database (such a backup can't bring history back), or if no backup could be made – nothing is cleaned up then

## 0.14.2 – 2026-11-22

- No more warning in Home Assistant's log at start-up (the version was read from disk in the event loop)

## 0.14.1 – 2026-11-19

- French translation: panel, setup, notifications and AI explanation

## 0.14.0 – 2026-11-16

- Keep used and Energy statistics, buttons never slowed, use seen for every entity, repack on MariaDB/PostgreSQL by hand, lighter counting, free space only where known, safer gap fix

## 0.13.1 – 2026-11-16

- Store and update links open right inside Home Assistant
- Error reports: a translated message shown on purpose (a refusal) is not reported as an error
- 3-part device identifiers, panel shows errors instead of spinning, no blocking read of manifest.json

## 0.13.0 – 2026-11-14

- How it is set up goes with the daily question (no names unless 'Share my setup' is on)

## 0.12.0 – 2026-11-14

- Update card (new version, your error fixed) and the version in the daily question

## 0.11.1 – 2026-11-14

- Files under a new address for every version, so a browser never mixes old and new files

## 0.11.0 – 2026-11-14

- Suggestions of the other apps (fits your home, from the same developer)

## 0.10.2 – 2026-11-14

- Errors from Home Assistant restarting or the network (502, timeout, no connection) are not reported

## 0.10.1 – 2026-11-14

- Help sends again (the websocket field 'id' clashed with the message's own)

## 0.10.0 – 2026-11-14

- Help - get help, answers from the developer, errors sent anonymously

## 0.9.0 – 2026-11-08

- New screenshots with the new name and design
- No NaN in Updated
- Say exactly how the database is read
- Sensors named in apps' own settings (Energy Pilot, Predbat, EMHASS ...) keep their history

## 0.8.1 – 2026-11-05

- Hassio in after_dependencies (it reads the add-on list)

## 0.8.0 – 2026-11-05

- Energy Doctor 0.1.0: energy spikes and negative hours, what fills the database, clean-up
- Save less often (Zigbee2MQTT throttle, groups, profiles, new devices), gaps, price of the same hour, causes, watch, backup first, AI explanation
- Tabs, Data per device with filters and search, graph and forecast, health check, statistics warnings, unaccounted use, retention, per-device levels, why-not list, weekly report, 5 languages
- Iterate the device registry without the deprecated mapping
- The size graph starts at once from hourly samples
- The first forecast is marked provisional
- Opens at once with the last picture and refreshes behind it
- The backup step shows that it is the backup that takes time
- Database size for MariaDB/MySQL and PostgreSQL
- Statistics warnings grouped with one button each, never for statistics Energy uses
- Data – "Lower" with one tap where a device can save less often
- Otherwise only "Saves a lot"
- Reads how entities are used (YAML as HA loads it, history platforms, AppDaemon/pyscript/Node-RED history calls), history vs. value, Never touch, add-ons it can't see, Stop saving via Zigbee2MQTT filtered_attributes
- An entity only counts as deleted when it has written nothing for days (set_state sensors are missing for a while after a restart)
- Clean-up page says why it is safe and lists what is cleaned, with size and why each one is fine
- Clean-up progress on Overview, nothing suggested twice while it runs, an interrupted clean-up goes on after a restart
- One progress bar for all running clean-ups, also ones started before 0.4.3
- Makes the file smaller after a clean-up (the recorder's own repack), shows the space freed at once and how much smaller the file got
- "Keep it like this" – a clean-up becomes a nightly rule that skips entities whose history comes into use
- Data shows "Keeps 3 days" and "Keep everything again"
- Recently shows the real change of the database once, from before the clean-ups began
- "not recorded" warnings are explained, not offered for deletion (HA warns about the setup, not the data)
- Health score with what to do, stat tiles, plain words with ? help, welcome, undo bar, empty states, two columns on wide screens, dark theme, gentle animations
- Renamed to Database Doctor – it covers the whole database, not just energy (settings and history come along from Energy Doctor)
