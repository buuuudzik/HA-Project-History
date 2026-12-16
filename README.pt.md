# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Planeie tarefas, registe avisos e pesquise trabalhos concluídos. O Project History funciona localmente no Home Assistant. O painel destina-se a administradores.

## Instalação

Extraia o arquivo na pasta local_apps do Home Assistant. Confirme que Dockerfile está junto a `local_apps/project_history/config.yaml`. Atualize a loja, instale o Project History a partir das aplicações locais, inicie e abra a interface.

## Quadro

A demo preserva os dados guardados. Use + para criar tarefas, avisos ou registos. O nome do projeto agrupa os registos. Concluir guarda a data e move o registo para o diário. Indique a duração em horas.

## Cópias de segurança

Nas definições transfira o JSON ou arraste uma cópia original do Project History. A confirmação substitui todos os registos. O ficheiro contém apenas registos. Datas em milissegundos Unix e ligações HTTP ou HTTPS. Conserve o original.

## Painel

Instale os ficheiros em Widgets. Adicione `project_history:` uma vez em `configuration.yaml`, reinicie o Home Assistant Core e registe o módulo JavaScript indicado. Copie o YAML para um cartão manual. Os cartões mostram apenas contagens e por predefinição estão reservados aos administradores.

![Project History](screenshots/board.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
