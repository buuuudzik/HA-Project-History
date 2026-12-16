# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Planifica tareas, registra avisos y busca trabajos terminados. Project History funciona localmente en Home Assistant. El panel es para administradores.

## Instalación

Descomprime el archivo en local_apps de Home Assistant. Comprueba que Dockerfile esté junto a `local_apps/project_history/config.yaml`. Actualiza la tienda, instala Project History desde las aplicaciones locales, inicia la aplicación y abre la interfaz.

## Tablero

La demo no modifica los datos guardados. Usa + para añadir tareas, avisos o registros. El nombre del proyecto agrupa las entradas. Completar guarda la fecha y mueve la entrada al registro. Introduce la duración en horas.

## Copias

En Ajustes descarga un JSON o arrastra una copia original de Project History. Al confirmar se reemplazan todas las entradas. Solo se guardan las entradas. Fechas en milisegundos Unix y enlaces HTTP o HTTPS. Conserva el original.

## Panel

Instala los archivos en Widgets. Añade `project_history:` una vez a `configuration.yaml`, reinicia Home Assistant Core y registra el módulo JavaScript indicado. Copia el YAML a una tarjeta manual. Las tarjetas solo muestran contadores y por defecto se reservan a administradores.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
