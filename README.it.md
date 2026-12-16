# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Pianifica attività, registra avvisi e cerca i lavori completati. Project History funziona localmente in Home Assistant. Il pannello è riservato agli amministratori.

## Installazione

Estrai l’archivio nella cartella local_apps di Home Assistant. Verifica che Dockerfile sia accanto a `local_apps/project_history/config.yaml`. Aggiorna lo store, installa Project History dalle app locali, avvia e apri l’interfaccia.

## Bacheca

La demo non modifica i dati salvati. Usa + per creare attività, avvisi o voci del diario. Il nome del progetto raggruppa le voci. Completa salva la data e sposta la voce nel diario. Indica la durata in ore.

## Backup

Nelle impostazioni scarica il JSON o trascina un backup originale di Project History. La conferma sostituisce tutte le voci. Il file contiene solo le voci. Date in millisecondi Unix e link HTTP o HTTPS. Conserva il file originale.

## Dashboard

Installa i file in Widget. Aggiungi `project_history:` una volta in `configuration.yaml`, riavvia Home Assistant Core e registra il modulo JavaScript indicato. Copia lo YAML in una scheda manuale. Le schede mostrano solo i conteggi e sono riservate agli amministratori per impostazione predefinita.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
