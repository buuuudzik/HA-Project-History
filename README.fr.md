# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Planifiez les tâches, notez les alertes et retrouvez les travaux terminés. Project History fonctionne localement dans Home Assistant. Le panneau est réservé aux administrateurs.

## Installation

Décompressez l’archive dans le dossier local_apps de Home Assistant. Vérifiez que Dockerfile est à côté de `local_apps/project_history/config.yaml`. Actualisez la boutique, installez Project History depuis les applications locales, démarrez et ouvrez l’interface.

## Tableau

La démo préserve vos données. Utilisez + pour créer une tâche, une alerte ou une entrée du journal. Le nom du projet regroupe les entrées. Terminer enregistre la date et déplace la tâche dans le journal. Indiquez la durée en heures.

## Sauvegarde

Dans les paramètres, téléchargez un JSON ou déposez une sauvegarde originale de Project History. La confirmation remplace toutes les entrées. Seules les entrées sont sauvegardées. Dates en millisecondes Unix et liens HTTP ou HTTPS. Conservez l’original.

## Tableau de bord

Installez les fichiers dans Widgets. Ajoutez `project_history:` une fois dans `configuration.yaml`, redémarrez Home Assistant Core et ajoutez le module JavaScript indiqué. Collez le YAML dans une carte manuelle. Les cartes affichent uniquement les compteurs. Accès administrateur par défaut.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
