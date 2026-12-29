<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="images/banner-still.webp">
  <img src="images/banner.webp" width="100%" alt="Neon na ciemnej kamienicy nad mokrym brukiem. Najpierw zapala się niebieski kot, potem kolejne litery cobblecat, a wszystko odbija się w ulicy. Kot macha ogonem">
</picture>

# cobblecat po polsku

Podajesz prawdziwą ulicę, dostajesz ją jako mapę do gry w przeglądarce albo do innego silnika, razem z prawdziwym ukształtowaniem terenu.

1. W Claude Code: `/plugin marketplace add kinetixia/cobblecat`, potem `/plugin install cobblecat@cobblecat`.
2. Napisz na przykład „zbuduj ulicę Piotrkowską w Łodzi do mojej gry w przeglądarce”.

| Polecenie | Co robi |
| --- | --- |
| `fetch` | pobiera otwartą mapę i wysokości gruntu |
| `look` | pobiera zdjęcia z góry i zaznacza, co się zmieniło od powstania mapy |
| `photos` | pobiera otwarte zdjęcia ulicy i wycina widok na każdy dom |
| `research` | wypisuje, co trzeba sprawdzić w internecie |
| `build` | buduje ulicę, ale dopiero po sprawdzeniu w internecie (`--draft` robi szkic od razu) |
| `install` | kopiuje gotową mapę do Twojej gry w three.js i pokazuje, co dopisać |
| `view` | otwiera ulicę, po której można chodzić |

Claude Code przechodzi te kroki sam. W grze w three.js wystarczy `install <folder gry>` i kilka linijek, które wypisze. `build --for engine` zapisuje pliki `.glb` do Godota, Unity, Unreala i Blendera.

## Nowości

| Co | W skrócie |
| --- | --- |
| Prawdziwe wejścia | Drzwi z mapy wygrywają ze zgadywanymi |
| Dachy z lotu ptaka | Kolory i spadki dachów z otwartych zdjęć lotniczych Polski, Francji, Hiszpanii albo własnych |
| Szybciej na telefonie | Niewidoczne ściany nie są rysowane |
| Deszcz i wnętrza | Mokra szyba z wycieraczką, pokoje za drzwiami sklepu, banku i mieszkania |

## Sam sprawdza swoją mapę

Zanim `build` zapisze mapę, cobblecat sam ją obchodzi. Staje w setkach miejsc na wysokości oczu gracza, rozgląda się, wpada na ściany i porównuje to, co widać, z tym, co zatrzymuje ciało. Szpary, dziury, niewidzialne ściany, ściany bez kolizji, złą wysokość gruntu, źle stojące przedmioty i zastawione drzwi naprawia regułą, na każdej mapie, a potem idzie sprawdzić jeszcze raz. Czego nie umie naprawić, wypisuje razem z miejscem w pliku `patrol.json`. `--no-patrol` to wyłącza, na przykład przy szybkich próbach.

## Cała dzielnica

`fetch --radius 1000`, a potem `build --sectors` dzieli teren na kawałki po 64 m, każdy w wersji bliskiej i dalekiej. Gra trzyma w pamięci tylko to, co jest wokół gracza. Kawałki wczytuje fpsfit (od wersji 0.2), a cobblecat dokłada niebo, deszcz i latarnie. Próba: 1,9 na 1,9 km centrum Łodzi, 3656 budynków, 512 MB na serwerze, 5 minut budowania razem z patrolem.

## Zimowy wieczór w deszczu

Ustaw `hour: 15.9, day: 357, weather: DUSK_RAIN`. Asfalt jest wtedy mokry i odbija prawdziwą scenę, drzewa są gołe, świecą latarnie i okna. `film.js` dokłada to, co daje kamera w aucie: poświatę świateł, krople na szybie, rozmycie w ruchu i kolory. Na gotowej stronie z `view` dopisz do adresu `?mood=dusk&drops=0.8`.

Mapa działa razem z kimpact (fizyka), getaway (mechaniki) i fpsfit (szybkość).

## Co jest prawdziwe

**Prawdziwe:** wysokość gruntu (w Polsce pomiar laserowy co metr), obrysy budynków, liczba pięter tam, gdzie ktoś ją wpisał, numery domów, rodzaje sklepów, boczne ulice, przejścia, tory, trawniki, drzewa, latarnie, ławki i kosze.

**Ze zdjęć i z internetu, a gdy ich brak, zgadywane:** kolory, okna, balkony i ozdoby. Możesz też po prostu napisać „numer 12 jest żółty, ma 7 okien w rzędzie i balkon nad bramą”.

Na Piotrkowskiej w Łodzi według otwartych zdjęć powstało 21 budynków, reszta jest nadal zgadywana. Rzeźby i drobne zdobienia są pominięte.

**Wymyślone:** wnętrza za szybami, zaparkowane auta i ślady zużycia na ścianach.

## Google Earth

Zasady Google zabraniają odtwarzania z niego budynków i odrysowywania mapy, więc cobblecat nic z niego nie bierze. `look` zapisuje za to plik `outlines.kml` z naszymi obrysami. Otworzysz go w Google Earth i sam zobaczysz, gdzie mapa jest stara.

W opisie gry musi być: © OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn.

Nie sprawdzono jeszcze płynności na prawdziwej karcie graficznej i telefonie ani wczytania w Godocie, Unity i Unrealu. Polskich zdjęć lotniczych z geoportalu nie udało się pobrać z naszego komputera testowego, bo serwer odrzucał połączenie.

## Inne projekty Kinetixia

| Projekt | Co robi |
| --- | --- |
| [kimpact](https://github.com/kinetixia/kimpact/blob/main/docs/START-PL.md) | Fizyka aut, ludzi i przedmiotów |
| [fpsfit](https://github.com/kinetixia/fpsfit/blob/main/docs/START-PL.md) | Przyspiesza gry |
| [getaway](https://github.com/kinetixia/getaway/blob/main/docs/START-PL.md) | Napady, policja i ruch uliczny |
| [npcbit](https://github.com/kinetixia/npcbit/blob/main/docs/START-PL.md) | Mieszkańcy, którzy mówią i pamiętają |
| [bugrook](https://github.com/kinetixia/bugrook/blob/main/docs/START-PL.md) | Znajduje błędy i dziury |
| [playermind](https://github.com/kinetixia/playermind/blob/main/docs/START-PL.md) | Gdzie utykają gracze Roblox |
| [looplynx](https://github.com/kinetixia/looplynx/blob/main/docs/START-PL.md) | Czemu gra Roblox się zacina |
| [backtrack](https://github.com/kinetixia/backtrack/blob/main/docs/START-PL.md) | Cofa jedną rzecz zrobioną przez Claude |
| [stunttux](https://github.com/kinetixia/stunttux/blob/main/docs/START-PL.md) | Sprawdza zmiany w Linuksie na kopii |
| [tungral](https://github.com/kinetixia/tungral) | Zabezpieczenie Debiana |
