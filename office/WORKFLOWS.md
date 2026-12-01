# Warsztat grafik i prezentacji Wroc.NET

Czytaj tylko sekcję potrzebną do bieżącego zadania. Zasady redakcyjne i bezpieczeństwo faktów są w [AGENTS.md](AGENTS.md), a zapis treści w [README archiwum](content/README.md).

## Identyfikacja wizualna

Wroc.NET powinien być kojarzony z:
- fioletem, purpurą i gradientami;
- estetyką retro-tech / pixel-art;
- połączeniami sieciowymi i motywami społeczności;
- kodem, terminalem, ekranami, neonowym światłem;
- mocną typografią;
- czytelnym, nowoczesnym layoutem;
- charakterem społeczności developerów, a nie generycznym marketingiem korporacyjnym.

Grafiki referencyjne (prefiks `brand-`) znajdują się w `office/content/images/`. Przed proponowaniem nowej grafiki sprawdź dostępne przykłady, jeśli narzędzia danego środowiska pozwalają na odczyt plików. Traktuj je jako źródło prawdy dla stylu, kompozycji, kolorystyki i poziomu „tech”.
Utrzymuj 5–10 reprezentatywnych referencji zamiast dużej liczby podobnych plików.
Nie modyfikuj grafik referencyjnych bez wyraźnej prośby.

## Zasady dla grafik

To jedyne miejsce na zasady i warsztat tworzenia banerów. Pozostałe dokumenty mają do niego odsyłać.

- Jedna główna idea na grafikę.
- Mało tekstu, czytelna hierarchia, mocny kontrast.
- Nie upychaj pełnego opisu wydarzenia na obrazie — najważniejsze: nazwa wydarzenia, data lub jedno hasło.
- Nie twórz generycznych stockowych grafik biznesowych.
- Nie dodawaj logotypów ani nazw partnerów, jeśli użytkownik ich nie podał.
- Do generacji AI: prompt zgodny z referencjami z `office/content/images/` (pliki `brand-*`), styl retro-tech/neon, kolory violet/purple. Domyślne formaty: 1920x1080 (social), 1200x600 (ogólny banner); dla głównego zdjęcia grupy Meetup stosuj 1200x675 (16:9), jak w sprawdzonym przykładzie poniżej. Wymagania konkretnego kanału mają pierwszeństwo.
- Banery wydarzeń przygotowuj od początku do końca bez ręcznej pracy w Canva/Figma: tło może powstać w AI, a dokładny tekst, oryginalne logo i prawdziwe portrety składaj programowo. Poprawki i eksport gotowego pliku także wykonuj automatycznie.
- Speaker photos: finalne (~400x400px, JPG/PNG) w `assets/images/speakers/`; oryginałów nie przechowujemy w repozytorium.

### Dane i materiały do banerów wydarzeń

- Najpierw odczytaj właściwy post z `_posts/`: numer, datę, godzinę, miejsce, program i `talks[].speaker_ids`. Nazwiska i ścieżki `photo` pobieraj z [_data/speakers.yml](../_data/speakers.yml) według tych identyfikatorów. Nie pytaj użytkownika ponownie o dane ani pliki, które są już w repozytorium.
- Aktualną lokalizację sprawdzaj w [_data/location.yml](../_data/location.yml), a dostępne materiały partnerów w [_data/partners.yml](../_data/partners.yml). Sama obecność partnera w bazie nie potwierdza jego udziału w konkretnym wydarzeniu.
- Używaj [lokalnego logo Wroc.NET](../assets/images/logo.png) i istniejących plików zdjęć/logotypów. Zgłaszaj tylko faktyczne braki; nie kopiuj programu ani prelegentów z poprzedniego spotkania. Jeśli post zapowiada ogłoszenie programu później, nie wymyślaj wystąpień ani osób.

### Generowanie obrazów: Azure Foundry

- Konfiguracja jest dostępna przez zmienne środowiskowe: `IMG_AI_MODEL_ENDPOINT` (adres API generowania), `IMG_AI_MODEL_APIKEY` (sekretny klucz) i `IMG_AI_MODEL_NAME` (nazwa modelu/deploymentu).
- Odczytuj je w procesie wywołującym API; nie zapisuj wartości w kodzie, promptach, dokumentacji ani repozytorium. Nie wyświetlaj klucza w rozmowie, logach ani argumentach poleceń.
- Przed generowaniem sprawdź dostępność zmiennych i zgodność żądania z API danego modelu. Błędy połączenia lub generacji zgłaszaj jawnie, bez ujawniania sekretów; nie deklaruj sukcesu bez odebrania i sprawdzenia obrazu.
- Test połączenia wykonuj neutralnym promptem bez przesyłania kodu, danych osobowych ani lokalnych materiałów.

### Banery wydarzeń: generowanie i publikacja

- Wzorzec: [baner 172](../assets/images/2026-11-17-172-meetup.jpg), [zapisane tło AI](content/images/2026-11-17-172-meetup-background.png) i [generator](generate_meetup_banner.py). Tło powstało w Azure Foundry przez MAI-Image-2.5, bez przesyłania portretów i logotypów.
- Jeden wspólny generator rozpoznaje układ z `talks[].speaker_ids`: `solo_panel` to prelekcja jednej osoby i panel trzech osób (172), a `two_talks` to dwie prelekcje jednoosobowe albo prelekcja jednej osoby oraz prelekcja dwóch osób w dowolnej kolejności (173). Generator zachowuje kolejność `talks` z posta. Sesje bez `speaker_ids` (np. otwarty panel z uczestnikami) są w poście, ale nie na banerze. Po jej zmianie przestaw także opisy i bio w treści posta, tematy i nazwiska w tytule oraz alt baneru, a następnie odśwież obie kopie grafiki. Inne układy kończą się błędem. Rozszerzaj ten generator, nie twórz kopii dla kolejnego numeru spotkania. Wymagany jest jeden partner strategiczny; wspierających może być od 1 do 12 (po pominięciu patronów medialnych, patrz niżej). W `solo_panel` dla dokładnie pięciu zachowany jest układ historyczny, w pozostałych przypadkach (`partner_positions`) logotypy trafiają do siatki 3 kolumn pod mniejszym logo strategicznym. Poza patronami medialnymi nie pomijaj logotypów ani osób. Kadry portretów są przypisane do identyfikatorów osób, nie numerów spotkań.
- W `two_talks` obie prelekcje mają równorzędne, jednakowej wysokości bloki oraz tytuły tej samej wielkości i grubości. Sesje umieszczaj bezpośrednio na wspólnym tle, bez prostokątnych ramek i jednolitych paneli, jak na banerze 172; rozdzielaj je odstępem. Nie dotyczy to ramki numeru spotkania ani białych pól logotypów partnerów. Nie wyróżniaj pierwszej jako głównej bez potwierdzonego powodu. Generator wymaga minimum 10 px dla każdego napisu przy podglądzie szerokości 358 px (baner na ekranie 390 px), czyli obecnie fontu co najmniej 34 px w pliku 1200 px. Długi tytuł lub nazwisko ma zakończyć generowanie błędem, zamiast wymuszać pomniejszenie tekstu. Logo partnera to obraz, nie tekst objęty tą kontrolą. Historyczny układ 172 pozostaje bez zmian; jego poprawny eksport nie dowodzi czytelności nowych układów.
- Nie pokazuj szarej sylwetki jako portretu na finalnym banerze. W `two_talks` brak `photo` lub wskazanie `placeholder` daje jawny komunikat i blok tekstowy z nazwiskiem, bez wymyślania twarzy. Błędna ścieżka do rzeczywistego zdjęcia nadal przerywa generowanie; nie jest traktowana jak potwierdzony brak portretu.
- Partner strategiczny ma wyraźnie większe logo niż wspierający. W `two_talks` (173) na dole jest pas: po lewej logo strategiczne (do 300 px szerokości), po prawej logotypy wspierających w dwóch rzędach na białych polach. Generator pomija patronów medialnych (`role: Patron medialny`) w każdym układzie, więc ponowne renderowanie 172 też ich nie pokaże; na stronie nadal są widoczni. W `solo_panel` (172) logo strategiczne jest wyśrodkowane w lewej części baneru, a pod nim patroni na białych polach: przy pięciu pionowy znak Wrocławskiego Portalu po lewej i pozostałe cztery w siatce 2×2, przy innej liczbie równa siatka 3 kolumn, w kolejności z `partners.yml`. Zachowuj oryginalne kolory patronów i oznaczenie Oddziału Dolnośląskiego PTI. Przed kolejnym wydarzeniem potwierdź udział partnerów — generator czyta bieżącą bazę, nie osobną listę dla wydarzenia.
- Źródłowe logo Wroc.NET ma jasne pozostałości tła na samym obrysie. Funkcja `banner_logo` usuwa je lekko zwężoną, wygładzoną maską kołową. Nie zmieniaj rysunku, napisów ani współdzielonego pliku logo. Zawsze obejrzyj krawędź na ciemnym tle.
- Generator wymaga Python 3, Pillow, PyYAML oraz Arial / Arial Bold albo Liberation Sans Regular / Bold. Ścieżki wyszukiwania są w `FONT_CANDIDATES`; brak fontu przerywa generowanie. Składa obraz w 2x rozdzielczości, a wynik zapisuje jako JPG RGB 1200×675, jakość 95, bez EXIF. Sprawdź rzeczywiste wymiary tła zwróconego przez API; wynikowy baner ma zachować 16:9 bez rozciągania.

Uruchom z katalogu głównego repozytorium:

```bash
python3 office/generate_meetup_banner.py _posts/2026-12-15-173-spotkanie-wroclawskiej-grupy-net.md

python3 -m unittest discover -s office -p 'test_generate_meetup_banner.py'
```

- Od spotkania 174 wszystkie banery używają wspólnego tła [meetup-background.png](content/images/meetup-background.png); nie generuj nowego dla każdego wydarzenia. Własne tło (`<data>-<nr>-meetup-background.png`) mają tylko 172 i 173 i ma ono pierwszeństwo, jeśli istnieje.
- Nowe tło generuje ten sam skrypt: dodaj `--generate-background` (nadpisuje zapisane tło; wymaga zmiennych `IMG_AI_MODEL_*`). Prompt i korekta koloru (przesunięcie barwy w stronę fioletu, przyciemnienie poświaty) są stałymi w skrypcie, więc zapisany PNG jest już po korekcie. Kolejne generowanie daje inny obraz, dlatego zwykle używaj zapisanego tła.
- Ponowne składanie używa zapisanego tła i nie wymaga wywołania AI. Generator zapisuje jeden plik w `assets/images/` (dla 172: `assets/images/2026-11-17-172-meetup.jpg`), którego używają strona i Meetup; osobnej kopii w `office/content/images/` nie ma. W `office/content/images/` zostaje tylko zapisane tło.
- W poście ustaw `header.image` i `header.teaser` na lokalną publiczną kopię oraz dodaj `header.image_description` jako alt. Nie zaczynaj opisu od `172. ` — motyw przepuszcza go przez Markdown, który potraktuje to jako listę; użyj np. „Baner 172. spotkania…”.
- Nie używaj `header.overlay_image` dla gotowego baneru z napisami i twarzami: tło jest kadrowane i przykrywane tekstem strony. Obecny styl wyświetla banery kategorii `spotkania` centralnie, maksymalnie 800 px szerokości, proporcjonalnie na telefonie, bez przycinania. Nie zmienia nagłówka strony głównej. Archiwum `/spotkania/` jest listą tekstową; miniatury są wykorzystywane w kartach siatki i podglądach udostępniania.
- Sprawdź finalny plik, zgodność programu i osób z postem, czytelność, obrysy logo, marginesy i hierarchię partnerów. Obejrzyj także miniaturę szerokości 358 px: oba tematy mają być czytelne i równorzędne, bez kolizji nazwisk i placeholderów. Sam brak błędu generatora nie zastępuje oceny wizualnej. Po podłączeniu do strony uruchom [walidację Website Admin](../.github/agents/wrocnet-website-admin.agent.md#ci-validation-checks-local) i obejrzyj widok desktopowy oraz mobilny. Przygotowanie obrazu nie oznacza publikacji na Meetup.

### Sprawdzony warsztat: baner z organizatorami

Przykład kompozycji: [baner Meetup z 20.10.2026](content/images/2026-10-20-meetup-organizatorzy.jpg). To wzorzec techniczny, nie stała lista osób ani potwierdzenie publikacji.

- Skład, kolejność, pisownię nazwisk i ścieżki portretów odczytuj z [_data/organizers.yml](../_data/organizers.yml). Pomijaj wpisy z pustym imieniem; przy brakującym portrecie zgłoś problem zamiast pomijać osobę lub wymyślać zdjęcie. Nie kopiuj składu ze starego banera.
- Używaj prawdziwych lokalnych portretów i [istniejącego logo](../assets/images/logo.png). Nie generuj ani nie przerabiaj twarzy przez AI. AI może przygotować tło, ale tekst, logo i portrety składaj deterministycznie.
- Sprawdzony układ dla ośmiu osób: cztery kolumny, dwa rzędy, okrągłe portrety z cienką fioletową obwódką, imię i nazwisko w dwóch wierszach. Nagłówek: logo, Wroc.NET, Wrocławska Grupa .NET, Organizatorzy. Przy innym składzie dostosuj układ, nie usuwaj osób dla zachowania siatki.
- Na stronie grupy Meetup prawą górną część banera zasłania logo organizacji nadrzędnej (zgłoszone przez użytkownika). Zostaw ten obszar bez tekstu, twarzy i naszego logo; napis „Organizatorzy” wyśrodkuj poziomo nad linią oddzielającą nagłówek od portretów. Dokładny rozmiar nakładki sprawdzaj na aktualnej stronie, także w widoku mobilnym - sam podgląd JPG nie potwierdza braku kolizji na Meetup.
- Tło może bazować na [brand-panel-gradient-cover.jpg](content/images/brand-panel-gradient-cover.jpg): dopasuj kadr do formatu, przyciemnij półprzezroczystą warstwą, zachowaj delikatną sieć połączeń i fakturę retro-tech. Nie modyfikuj pliku referencyjnego.

Paleta robocza użyta w tym banerze (nie zastępuje referencji marki):

| Zastosowanie | Kolor |
| --- | --- |
| Ciemna warstwa na tle | `#100923`, krycie około 61% |
| Wypełnienie obwódki portretu | `#302047` |
| Kontur portretu | `#B575DD` |
| Różowy akcent | `#E787ED` |
| Etykiety i tekst pomocniczy | `#EEB4F4`, `#E0CBED`, `#E8D8F3` |
| Główny tekst | `#FFFFFF` |

- Do takiego kolażu wystarcza Python + Pillow; dane YAML można czytać przez PyYAML. Najpierw sprawdź dostępność narzędzi. Renderuj w 2x rozdzielczości (2400x1350), potem zmniejszaj filtrem LANCZOS. W Pillow: `ImageOps.exif_transpose` przed kadrowaniem, `ImageOps.fit` bez rozciągania proporcji, maska kołowa w trybie `L`. Obejrzyj każdy kadr: twarze nie mogą być ucięte, a ich skala powinna być zbliżona.
- Używaj Arial / Arial Bold z obsługą polskich znaków; sprawdź dostępność fontów i szerokość podpisów. Zostaw bezpieczne marginesy, nie umieszczaj nazwisk ani twarzy przy krawędziach.
- Eksport do Meetup: JPG w RGB, 1200x675, jakość 95, `subsampling=0`, bez zbędnych metadanych zdjęć źródłowych. Otwórz wynik i zweryfikuj wizualnie zdjęcia, podpisy, kontrast i marginesy oraz technicznie format, wymiary, wagę pliku i zgodność składu z YAML.
- Gotowy obraz zapisuj według [konwencji archiwum treści](content/README.md#konwencja-nazewnictwa). Podglądy i pliki badawcze trzymaj poza repozytorium. Przygotowanie pliku nie oznacza podmiany na Meetup - nie deklaruj publikacji bez faktycznego wgrania i sprawdzenia.

### Domyślny obraz udostępniania (og:image)

- [og-default.jpg](../assets/images/og-default.jpg) (1200x630) pokazują linki do stron bez własnego baneru, w tym strona główna. Składa go [generator](generate_og_image.py) z tła strony głównej, logo (przez `banner_logo`) i tekstu w Arialu: `python3 office/generate_og_image.py`.
- Logo, nazwa i hasło stoją na środku, bo WhatsApp i część podglądów przycina obraz do kwadratu 630x630. Generator przerywa pracę, jeśli tekst nie mieści się w tym kwadracie.
- Spotkania 110-170, Plażowe spotkania 7-10 i Pre-WROC# 2020 udostępniają własny baner pobrany z wydarzenia na Meetup: `header.og_image` wskazuje `assets/images/YYYY-MM-DD-NR-meetup.jpg` (maks. 1200 px szerokości). To zmienia tylko podgląd linku, nie wygląd strony. Pre-WROC# 2018 i spotkanie 116 mają na Meetup samo logo WROC# na białym tle, więc zostają przy obrazie domyślnym. Nowe banery spotkań podpinaj przez `header.image`, jak opisano wyżej.
- Ścieżkę ustawia `og_image` w [_config.yml](../_config.yml). Motyw wstawia tę wartość także jako logo organizacji w danych strukturalnych, dlatego [_includes/schema.html](../_includes/schema.html) nadpisuje ten blok i używa kwadratowego `logo`.

## Prezentacje

Prezentacja otwierająca spotkanie to strona HTML na [reveal.js](https://revealjs.com/) w `slides/meetings/<numer>/`. Jekyll jej nie publikuje (`exclude` w [_config.yml](../_config.yml)). Wspólny wygląd i typy slajdów są w [slides/meetings/shared/](../slides/meetings/shared/), więc co miesiąc nie kopiujemy generatora ani obrazów.

- Dane spotkania (tytuły, prelegenci, data, następne spotkania, sala, partnerzy, organizatorzy, statystyki) zbiera `ruby slides/meetings/build.rb <numer>` z `_posts/` i `_data/` do `slides/meetings/<numer>/data.js`. Po każdej zmianie posta lub danych uruchom skrypt ponownie i commituj `data.js`.
- Nowa prezentacja: skopiuj `index.html` z poprzedniego spotkania, zmień numer w tytule, uruchom `build.rb`. Kolejność slajdów to kolejność `<section data-slide="...">`. Typy i ich atrybuty opisuje [deck.js](../slides/meetings/shared/deck.js); HTML wpisany do środka takiej sekcji trafia na slajd jako dodatkowa treść. Jednorazowe slajdy (artykuł, rekord zapisów, okładka magazynu) to zwykłe `<section><div class="frame">…</div></section>` z klasami z [deck.css](../slides/meetings/shared/deck.css); ich obrazy trzymaj w folderze spotkania.
- Nie przenoś automatycznie godzin (`data-times` slajdu `agenda`), liczby członków (`data-members`), zasad dotyczących napojów ani innych ustaleń konkretnego wydarzenia na następny meetup. Liczba członków pochodzi z potwierdzonych [faktów o społeczności](AGENTS.md#fakty-i-źródła).
- Statystyki slajdu „O grupie” liczy `build.rb` na dzień prezentowanego spotkania, włącznie z nim: lata od najstarszego posta, najwyższy numer spotkania, unikalne `speaker_ids`, liczba wpisów `talks` i osobno nienumerowane wydarzenia `inne`.
- Pokaz: otwórz `slides/meetings/<numer>/index.html` w przeglądarce z dysku (`file://`). Działa bez internetu: reveal.js leży w `slides/meetings/shared/vendor/`. Klawisz `S` otwiera widok prelegenta, `F` pełny ekran, `Esc` przegląd slajdów.
- PDF jest opcjonalny, tylko do wysyłki: `slides/meetings/export-pdf.sh <numer>` (headless Chrome, strony 1280 × 720). Nie trafia do repozytorium.
- Zrzuty ekranu strony rób headless Chrome (`--headless=new --screenshot=...`) i potwierdź, że pokazują właściwą wersję i sekcję strony. Podglądy i testowe screenshoty zapisuj poza repozytorium.
- Grafiki AI do slajdów (tła paneli, ikony) trzymaj w stylu `office/content/images/brand-*` (fiolet/róż, retro-tech, bez tekstu i logotypów w obrazie).
