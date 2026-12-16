# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Aufgaben planen, Warnungen erfassen und erledigte Arbeiten durchsuchen. Project History läuft lokal in Home Assistant. Das Panel ist für Administratoren.

## Installation

Das Archiv im Home-Assistant-Ordner local_apps entpacken. Dockerfile und `local_apps/project_history/config.yaml` müssen nebeneinander liegen. Den App-Store aktualisieren, Project History unter lokalen Apps installieren, starten und die Oberfläche öffnen.

## Übersicht

Die Demo verändert keine gespeicherten Daten. Mit + eine Aufgabe, Warnung oder einen Protokolleintrag anlegen. Ein Projektname gruppiert Einträge. Erledigt speichert das Abschlussdatum und verschiebt den Eintrag ins Protokoll. Dauer in Stunden eingeben.

## Sicherung

In den Einstellungen JSON herunterladen oder eine originale Project-History-Sicherung ablegen. Nach Bestätigung werden alle Einträge ersetzt. Nur Einträge werden gesichert. Zeitangaben in Unix-Millisekunden, Links mit HTTP oder HTTPS. Originaldatei aufbewahren.

## Dashboard

Unter Widgets die Dateien installieren. `project_history:` einmal in `configuration.yaml` eintragen, Home Assistant Core neu starten und das angezeigte JavaScript-Modul hinzufügen. YAML in eine manuelle Karte kopieren. Die Karten zeigen nur Zähler und sind standardmäßig Administratoren vorbehalten.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
