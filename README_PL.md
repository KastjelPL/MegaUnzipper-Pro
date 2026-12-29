[ENGLISH](https://github.com/KastjelPL/MegaUnzipper-Pro/blob/main/README.md) | [POLISH](https://github.com/KastjelPL/MegaUnzipper-Pro/blob/main/README_PL.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/logo.jpg" alt="Logo MegaUnzipper Pro">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/hero.jpg" alt="MegaUnzipper Pro Hero">
</p>

<p align="center">
  <a href="https://megaunzipper.megadesign.pl/">
    <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/btn-download.png" alt="Generuj i Pobierz">
  </a>
</p>

# 📦 MegaUnzipper Pro v2.0.0

**MegaUnzipper Pro v2.0.0** to lekki, pozbawiony zewnętrznych zależności (**czyste HTML, CSS i Vanilla JS**) generator online, który kompiluje zabezpieczony, jednoplikowy skrypt **`unzipper_pro.php`** do błyskawicznego rozpakowywania archiwów, zarządzania uprawnieniami CHMOD, pobierania plików z URL oraz instalacji CMS jednym kliknięciem bezpośrednio na serwerze.

🌐 **Generator online:** [https://megaunzipper.megadesign.pl](https://megaunzipper.megadesign.pl/)

Bez Node.js, bez narzędzi budowania, bez zewnętrznych CDN-ów i bez powolnego wgrywania tysięcy plików przez FTP. Wygeneruj własny `unzipper_pro.php` lokalnie w przeglądarce, wgraj na hosting, rozpakuj lub zainstaluj CMS w sekundę, a na koniec kliknij **Samozniszczenie**.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/generator.jpg" alt="Generator MegaUnzipper Pro v2.0">
</p>

## ✨ Co nowego w wersji 2.0.0

* **100% czyste HTML / CSS / Vanilla JS**: Całkowicie przebudowana architektura bez Node.js, Reacta i Vite. Wystarczy wrzucić pliki na dowolny hosting HTTPS i aplikacja działa od razu.
* **Zero zewnętrznych fontów i CDN-ów**: Zarówno strona generatora, jak i wygenerowany plik `unzipper_pro.php` korzystają wyłącznie z fontów systemowych — szybsze ładowanie, pełna niezależność i brak wycieku adresu skryptu w nagłówku `Referer`.
* **Pasek postępu na żywo i szczegółowe podsumowania**: Zwolnienie blokady sesji przed długimi operacjami (`session_write_close()`) zapewnia płynny pasek postępu (`0% → 100%` z licznikiem plików lub MB), który po zakończeniu zmienia się w czytelny pop-up ze szczegółami operacji (co zostało zrobione, gdzie zapisane, ile plików, czas wykonania) i przyciskiem **OK**.
* **Rozdzielone moduły „Pobieranie z URL” oraz „Instalator CMS”**: Dwie niezależne, przejrzyste karty w pełni dopasowane do jednego języka wybranego przy generowaniu pliku PHP.
* **Podgląd aktualnego CHMOD na żywo**: Wybranie dowolnego katalogu w zakładce CHMOD od razu odczytuje i wyświetla jego bieżące uprawnienia (np. `755 (drwxr-xr-x)`) oraz uprawnienia przykładowego pliku, ustawiając pod nie macierz konfiguratora.
* **Zaktualizowana lista 17 pakietów CMS (2026)**: Zweryfikowane linki dla WordPress, PrestaShop 8.2.9, OpenCart 4.1.0.4, Joomla 6.2.2, Drupal, Nextcloud, MediaWiki 1.46, Moodle 5.1, phpMyAdmin, Adminer, Roundcube 1.7.7, Matomo, YOURLS, Laravel 13, CodeIgniter 4.7, Bootstrap 5.3.9 i PHPMailer 7.5.3.

---

## 🚀 Główne moduły skryptu `unzipper_pro.php`

1. **Rozpakowywanie archiwów**: Obsługa `.zip`, `.tar`, `.tar.gz`/`.tgz`, `.rar` oraz `.7z` z paskiem postępu na żywo, trybami nadpisywania (`Pomiń`, `Nadpisz`, `Tylko starsze`) i automatycznym CHMOD po ekstrakcji.
2. **Rekurencyjna zmiana CHMOD + podgląd na żywo**: Odczytuje bieżące uprawnienia wybranego katalogu i pozwala masowo ustawić uprawnienia dla folderów (np. `755`) oraz plików (np. `644`).
3. **Pakowanie katalogów do ZIP**: Tworzy gotowe archiwum `.zip` z wybranego podfolderu lub całej strony bezpośrednio na dysku serwera.
4. **Pobieranie z URL**: Ściąga pliki i archiwa bezpośrednio z publicznych adresów `http`/`https` z weryfikacją certyfikatu SSL oraz ochroną przed SSRF.
5. **Instalator CMS 1-kliknięciem**: Pobiera, rozpakowuje i nadaje poprawne uprawnienia (`755`/`644`) dla 17 popularnych systemów CMS, narzędzi bazodanowych i frameworków.
6. **Zbiorcze usuwanie plików i folderów**: Wielokrotny wybór z modalnym potwierdzeniem i raportem usuniętych pozycji.
7. **Parametry serwera PHP na żywo** *(opcjonalnie)*: Diagnostyka wersji PHP, `memory_limit`, `max_execution_time`, `upload_max_filesize`, `post_max_size`, `ZipArchive` i `Zlib`.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/megaunzipper-view.jpg" alt="Widok panelu MegaUnzipper Pro">
</p>

## 🔒 Architektura bezpieczeństwa (Hardening v2.0)

`unzipper_pro.php` jest narzędziem **tymczasowym**, które po zakończeniu prac zawsze należy usunąć z serwera. Wersja 2.0 wprowadza wielowarstwową ochronę:

* **Lokalne hashowanie Bcrypt**: Hasło nigdy nie opuszcza przeglądarki. Generator automatycznie losuje silne 16-znakowe hasło i zapisuje w pliku PHP wyłącznie jego skrót `$2y$10$`.
* **Blokada Brute-Force po IP**: Nieudane próby logowania są zliczane per zahashowany adres IP w `.sessions/.ratelimit.json` (5 prób → 15 min blokady + opóźnienie `0.5s`), co uniemożliwia obejście limitu przez czyszczenie ciasteczek.
* **Chroniony katalog `.sessions/`**: Tworzony z uprawnieniami `0700` (fallback `0750`) wraz z automatycznym `.htaccess` (`Require all denied` / `Deny from all`) i `index.php`. Log audytu jest trzymany w `.sessions/` i znika całkowicie przy samozniszczeniu.
* **Autoryzacja endpointów i ochrona przed SSRF**: Endpointy AJAX (`?get_progress=1`, `?get_chmod=1`, `?check_url=1`) wymagają aktywnej sesji. Zewnętrzne URL-e dopuszczają wyłącznie publiczne adresy `http`/`https` (blokada `localhost` oraz sieci prywatnych/zarezerwowanych) przy włączonej weryfikacji SSL.
* **Ścisła izolacja katalogu (Anti Zip-Slip)**: Odrzucanie segmentów `..`, ścieżek absolutnych, bajtów `NUL` i symlinków. **Safe Extraction** chroni `.htaccess`, `.htpasswd`, `.env`, `.user.ini` oraz `.php*`/`.phtml`/`.phar` we **wszystkich formatach archiwów**, chyba że użytkownik świadomie zaznaczy wyjątek.
* **Ochrona sesji i prywatności**: `session_regenerate_id(true)` po logowaniu, ciasteczka `HttpOnly` + `SameSite=Strict`, wiązanie z User-Agent, tokeny CSRF we wszystkich akcjach POST (w tym przy logowaniu) oraz nagłówki `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` i `noindex, nofollow`.
* **Samozniszczenie (Dead Man's Switch)**: Automatycznie usuwa skrypt, katalog `.sessions/` i logi po upływie wybranego czasu (domyślnie 24h) oraz udostępnia przycisk natychmiastowego samozniszczenia w stopce.

---

## 🛠️ Jak używać

1. Otwórz **[https://megaunzipper.megadesign.pl](https://megaunzipper.megadesign.pl/)** (lub otwórz `index.html` lokalnie w przeglądarce).
2. Ustaw login, hasło (lub zachowaj wygenerowane silne hasło), język panelu PHP (`PL`, `EN`, `DE`, `ES`, `FR`, `IT`, `PT`) oraz czas samozniszczenia.
3. Kliknij **Pobierz `unzipper_pro.php`**.
4. Wgraj `unzipper_pro.php` (oraz np. archiwum `.zip`) przez FTP do docelowego katalogu na hostingu.
5. Otwórz `https://twojadomena.pl/unzipper_pro.php`, zaloguj się, wykonaj operacje i na koniec kliknij **Samozniszczenie**.

---

## 📁 Struktura projektu (bez procesu budowania)

```text
├── index.html            # Główna strona generatora (PL/EN)
├── .htaccess             # Przekierowanie HTTPS, HSTS, ścisłe CSP i nagłówki bezpieczeństwa
├── robots.txt            # Reguły dla robotów indeksujących
├── sitemap.xml           # Mapa strony dla megaunzipper.megadesign.pl
├── css/
│   └── style.css         # Responsywny ciemny interfejs 1920px (wyłącznie fonty systemowe)
├── js/
│   ├── app.js            # Logika strony, przełącznik PL/EN i generator haseł
│   ├── bcrypt.min.js     # Lokalna biblioteka bcryptjs UMD
│   ├── language-packs.js # 7 pełnych pakietów językowych dla generowanego PHP
│   └── php-template.js   # Kompilator zabezpieczonego skryptu unzipper_pro.php v2.0.0
└── images/
    ├── favicon.svg       # Favikona SVG z logo aplikacji
    ├── og-image.png      # Grafika Open Graph
    ├── logo.jpg          # Logo projektu
    ├── hero.jpg          # Grafika nagłówkowa README
    ├── generator.jpg     # Podgląd generatora do README
    ├── megaunzipper-view.jpg # Podgląd panelu PHP do README
    └── btn-download.png  # Przycisk pobierania w README
```

---

## 📜 Licencja

Projekt udostępniony na licencji **GNU General Public License v3.0** ([LICENSE](LICENSE)).  
Autor: **Maciej Łukasik** — [megadesign.pl](https://megadesign.pl)
