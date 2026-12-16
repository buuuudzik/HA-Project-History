# Project History

[![Project History · Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2Fbuuuudzik%2FHA-Project-History)

[English](README.md) · [Polski](README.pl.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Português](README.pt.md)

Planuj zadania, zapisuj ostrzeżenia i przeszukuj dziennik wykonanych prac. Project History działa lokalnie w Home Assistant. Panel jest przeznaczony dla administratorów.

## Instalacja

Rozpakuj archiwum w katalogu local_apps Home Assistanta. Sprawdź, czy obok pliku `local_apps/project_history/config.yaml` znajduje się Dockerfile. Odśwież sklep z aplikacjami, zainstaluj Project History z sekcji aplikacji lokalnych, uruchom i otwórz interfejs.

## Praca z tablicą

Tryb Demo pozwala sprawdzić aplikację bez zmian w zapisanych danych. Kliknij + w kolumnie, aby dodać zadanie, ostrzeżenie lub wpis do dziennika. Nazwa projektu służy do grupowania wpisów. Przycisk Zakończ zapisuje datę wykonania i przenosi wpis do dziennika. Czas pracy podaj w godzinach.

## Kopie zapasowe

W Ustawieniach pobierz JSON lub upuść oryginalną kopię Project History. Po potwierdzeniu zawartość tablicy zostanie zastąpiona. Plik zawiera tylko wpisy. Daty są zapisane w milisekundach Unix. Linki muszą zaczynać się od HTTP lub HTTPS. Zachowaj też oryginalny plik.

## Dashboard

W zakładce Widżety zainstaluj pliki. Dodaj raz wpis `project_history:` do `configuration.yaml`, zrestartuj Home Assistant Core i dodaj wskazany moduł JavaScript. Wklej wygenerowany YAML do karty ręcznej. Karty pokazują tylko liczniki. Domyślnie dostęp mają administratorzy.

![Project History](screenshots/tablica.png)

[Home Assistant · Local apps](https://contributors.home-assistant.io/apps/first-app/)
