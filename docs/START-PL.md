# streetsmith po polsku

Podajesz prawdziwą ulicę, dostajesz ją jako model do Roblox, razem z prawdziwym ukształtowaniem terenu.

1. W Claude Code: `/plugin marketplace add kinetixia/streetsmith`, potem `/plugin install streetsmith@streetsmith`.
2. Napisz na przykład „zbuduj ulicę Piotrkowską w Łodzi do Roblox”.
3. Przenieś wynik z folderu `.streetsmith` do Roblox Studio:

| Krok | Co zrobić |
| --- | --- |
| 1 | Import 3D, wybierz plik `.glb`, Scale Unit: Studs, Merge Meshes: wyłączone |
| 2 | Prawy przycisk na Workspace, Insert from File, wybierz `-data.rbxmx` |
| 3 | Wklej zawartość `setup.luau` do Command Bar i naciśnij Enter |

Skrypt ustawia materiały, światło i proste kolizje. W grze nic po nim nie działa w tle.

**Prawdziwe:** wysokość gruntu (w Polsce pomiar laserowy co metr), obrysy budynków, liczba pięter tam, gdzie ktoś ją wpisał, numery domów, rodzaje sklepów, boczne ulice, przejścia, tory, trawniki, drzewa, latarnie, ławki i kosze.

**Zgadywane:** kolory, okna, balkony i ozdoby, dopóki nie opiszesz budynku. Wystarczy napisać Claude, na przykład „numer 12 jest żółty, ma 7 okien w rzędzie i balkon nad bramą”.

W opisie gry musi być: © OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn.

Pluginu nie sprawdzono jeszcze w prawdziwym Roblox Studio, a liczby klatek na telefonach nie zmierzono.
