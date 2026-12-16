# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Plan work, record warnings and keep a searchable history of completed tasks. Project History runs locally inside Home Assistant. The panel is for administrators.

## Installation

Extract the archive into the Home Assistant local_apps folder. Check that `local_apps/project_history/config.yaml` sits alongside Dockerfile. Refresh the app store, install Project History from Local apps, start it and open the web UI.

## Using the board

Open Demo to try sample entries without changing saved data. Use + in a column to create a task, warning or log entry. Enter a project name to group entries. Mark done records the completion date and moves the entry to the work log. Duration is measured in hours.

## Backups

In Settings download a JSON backup or drop an original Project History backup to replace the board after confirmation. The file contains entries only. Dates use Unix milliseconds. Links must start with HTTP or HTTPS. Keep a separate copy of the original file.

## Dashboard

Under Widgets install the files. Add `project_history:` once to `configuration.yaml`, restart Home Assistant Core and register the displayed JavaScript module. Copy the generated YAML into a manual card. Cards show counts only. Administrator-only access is enabled by default.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
