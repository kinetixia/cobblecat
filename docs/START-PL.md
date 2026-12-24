# streetsmith po polsku

Podajesz prawdziwą ulicę, dostajesz ją jako mapę do Roblox, do gry w przeglądarce albo do innego silnika, razem z prawdziwym ukształtowaniem terenu.

1. W Claude Code: `/plugin marketplace add kinetixia/streetsmith`, potem `/plugin install streetsmith@streetsmith`.
2. Napisz na przykład „zbuduj ulicę Piotrkowską w Łodzi do Roblox”.
3. Przenieś wynik z folderu `.streetsmith` do Roblox Studio:

| Krok | Co zrobić |
| --- | --- |
| 1 | Import 3D, wybierz plik `.glb`, Scale Unit: Studs, Merge Meshes: wyłączone |
| 2 | Prawy przycisk na Workspace, Insert from File, wybierz `-data.rbxmx` |
| 3 | Wklej zawartość `setup.luau` do Command Bar i naciśnij Enter |

Skrypt ustawia materiały, światło i proste kolizje. W grze nic po nim nie działa w tle.

## Gra w przeglądarce

Napisz „zbuduj tę ulicę do gry w przeglądarce” albo wpisz:

| Polecenie | Co robi |
| --- | --- |
| `build --street Głęboka --for web` | zapisuje mapę, moduł `city.js` i stronę |
| `view` | otwiera ulicę, po której można chodzić |
| `build --street Głęboka --for engine` | zapisuje pliki `.glb` do Godota, Unity, Unreala i Blendera |

W swojej grze w three.js wystarczy `loadCity` z pliku `city.js`. Daje niebo, słońce, cienie, lżejsze domy w oddali i kolizje.

## Co jest prawdziwe

**Prawdziwe:** wysokość gruntu (w Polsce pomiar laserowy co metr), obrysy budynków, liczba pięter tam, gdzie ktoś ją wpisał, numery domów, rodzaje sklepów, boczne ulice, przejścia, tory, trawniki, drzewa, latarnie, ławki i kosze.

**Zgadywane:** kolory, okna, balkony i ozdoby, dopóki nie opiszesz budynku. Wystarczy napisać Claude, na przykład „numer 12 jest żółty, ma 7 okien w rzędzie i balkon nad bramą”.

W opisie gry musi być: © OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn.

Pluginu nie sprawdzono jeszcze w prawdziwym Roblox Studio, wersji do silników nie otwarto w Godocie, Unity ani Unrealu, a liczby klatek na prawdziwej karcie graficznej i telefonie nie zmierzono.
