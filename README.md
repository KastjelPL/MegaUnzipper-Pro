[ENGLISH](https://github.com/KastjelPL/MegaUnzipper-Pro/blob/main/README.md) | [POLISH](https://github.com/KastjelPL/MegaUnzipper-Pro/blob/main/README_PL.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/logo.jpg" alt="MegaUnzipper Pro Logo">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/hero.jpg" alt="MegaUnzipper Pro Hero">
</p>

<p align="center">
  <a href="https://megaunzipper.megadesign.pl/">
    <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/btn-download.png" alt="Generate & Download">
  </a>
</p>

# 📦 MegaUnzipper Pro v2.0.0

**MegaUnzipper Pro v2.0.0** is a lightweight, zero-dependency (**pure HTML, CSS & Vanilla JS**) online generator that compiles a hardened, standalone **`unzipper_pro.php`** script for fast server-side archive extraction, recursive CHMOD management, remote file downloads, and 1-click CMS deployments.

🌐 **Live Generator:** [https://megaunzipper.megadesign.pl](https://megaunzipper.megadesign.pl/)

No Node.js, no build tools, no external CDNs, and no slow file-by-file FTP uploads. Generate your secured `unzipper_pro.php` directly in your browser, upload it to your hosting, extract or deploy in seconds, and click **Self-Destruct** when done.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/generator.jpg" alt="MegaUnzipper Pro v2.0 Generator">
</p>

## ✨ What's New in v2.0.0

* **100% Pure HTML / CSS / Vanilla JS**: Completely rebuilt without Node.js, React, or Vite. Drop the files onto any HTTPS hosting and it works immediately.
* **Zero External Fonts & CDNs**: Both the generator website and the generated `unzipper_pro.php` use system fonts only — faster load times, full offline support, and zero URL leakage via `Referer`.
* **Real-Time Progress & Detailed Result Modals**: Session locks are released before long operations (`session_write_close()`), so progress bars update live (`0% → 100%` with file/byte counters) and transition smoothly into a detailed summary pop-up showing exactly what was extracted, packed, installed, or blocked (with an **OK** confirmation button).
* **Dedicated Cards for Remote URL & 1-Click CMS Installer**: Split into two clear, independent modules in a pure single-language interface matching the language chosen during generation.
* **Live CHMOD Inspector**: Selecting any directory in the CHMOD card immediately reads and displays its current octal & symbolic permissions (e.g. `755 (drwxr-xr-x)`) plus a sample file's permissions, pre-filling the interactive matrix.
* **Updated 2026 CMS Catalog**: 17 curated, verified live packages (WordPress, PrestaShop 8.2.9, OpenCart 4.1.0.4, Joomla 6.2.2, Drupal, Nextcloud, MediaWiki 1.46, Moodle 5.1, phpMyAdmin, Adminer, Roundcube 1.7.7, Matomo, YOURLS, Laravel 13, CodeIgniter 4.7, Bootstrap 5.3.9, PHPMailer 7.5.3).

---

## 🚀 Key Modules Inside `unzipper_pro.php`

1. **Multi-Format Archive Extractor**: Extracts `.zip`, `.tar`, `.tar.gz`/`.tgz`, `.rar`, and `.7z` with live progress, overwrite controls (`Skip`, `Overwrite`, `Overwrite if Older`), and automatic post-extraction CHMOD.
2. **Recursive CHMOD Manager + Live Inspector**: Inspects current folder/file permissions on selection and applies custom permissions recursively using an interactive visual matrix.
3. **Directory Compressor (ZIP)**: Packs any subfolder or the entire working directory into a timestamped `.zip` archive directly on the server.
4. **Remote URL Downloader**: Downloads archives directly from any public `http`/`https` URL to your hosting with full SSL verification and SSRF protection.
5. **1-Click CMS Installer**: Downloads, extracts, and sets permissions (`755`/`644`) for 17 popular CMS platforms, database tools, and frameworks in one click.
6. **Bulk File & Folder Deleter**: Multi-select deletion with confirmation modal and detailed summary.
7. **Live PHP Server Parameters** *(optional)*: Inspects PHP version, `memory_limit`, `max_execution_time`, `upload_max_filesize`, `post_max_size`, `ZipArchive`, and `Zlib`.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/KastjelPL/MegaUnzipper-Pro/main/images/megaunzipper-view.jpg" alt="MegaUnzipper Pro Panel View">
</p>

## 🔒 Security Architecture (v2.0 Hardening)

`unzipper_pro.php` is designed as a **temporary** webmaster utility that should always be deleted after use. Version 2.0 adds multiple defense-in-depth layers:

* **Local Bcrypt Hashing**: Passwords never leave your browser. The generator creates a strong random 16-character password by default and embeds only its `$2y$10$` Bcrypt hash.
* **IP-Based Brute-Force Lockout**: Failed login attempts are tracked per hashed IP inside `.sessions/.ratelimit.json` (5 attempts → 15-minute lockout + `0.5s` delay), preventing cookie-clearing bypasses.
* **Protected `.sessions/` Directory**: Created with `0700` permissions (fallback `0750`) along with an auto-generated `.htaccess` (`Require all denied` / `Deny from all`) and `index.php`. Audit logs live inside `.sessions/` and are wiped automatically on self-destruct.
* **Authenticated Endpoints & SSRF Protection**: AJAX endpoints (`?get_progress=1`, `?get_chmod=1`, `?check_url=1`) strictly require an active authenticated session. External URLs are validated to allow only public `http`/`https` targets (blocking `localhost`, private, and reserved IP ranges) with SSL verification enabled.
* **Strict Path Traversal & Anti Zip-Slip**: Rejects `..` path segments, absolute paths, NUL bytes, and symlinks. **Safe Extraction** protects `.htaccess`, `.htpasswd`, `.env`, `.user.ini`, and `.php*`/`.phtml`/`.phar` across **all archive formats** unless explicitly overridden via checkbox.
* **Session & Privacy Hardening**: `session_regenerate_id(true)` on login, `HttpOnly` + `SameSite=Strict` cookies, User-Agent binding, CSRF tokens on all POST actions (including login), plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `noindex, nofollow`.
* **Dead Man's Switch (Auto Self-Destruct)**: Automatically deletes the script, `.sessions/`, and logs after the chosen lifetime (default: 24 hours), plus a 1-click manual **Self-Destruct** button in the footer.

---

## 🛠️ How to Use

1. Open **[https://megaunzipper.megadesign.pl](https://megaunzipper.megadesign.pl/)** (or open `index.html` locally in any browser).
2. Set your username, password (or keep the generated strong password), interface language (`PL`, `EN`, `DE`, `ES`, `FR`, `IT`, `PT`), and auto-destruction timer.
3. Click **Download `unzipper_pro.php`**.
4. Upload `unzipper_pro.php` (and your `.zip` archive if extracting) via FTP to the target directory on your hosting.
5. Open `https://yourdomain.com/unzipper_pro.php`, log in, perform your tasks, and click **Self-Destruct** when finished.

---

## 📁 Project Structure (Zero Build Required)

```text
├── index.html            # Main generator page (PL/EN)
├── .htaccess             # Production HTTPS redirect, HSTS, strict CSP & security headers
├── robots.txt            # Crawler instructions
├── sitemap.xml           # Sitemap for megaunzipper.megadesign.pl
├── css/
│   └── style.css         # Responsive 1920px dark UI (system fonts only)
├── js/
│   ├── app.js            # Frontend controller, i18n & password generator
│   ├── bcrypt.min.js     # Local client-side bcryptjs UMD bundle
│   ├── language-packs.js # 7 language packs for generated PHP
│   └── php-template.js   # Hardened unzipper_pro.php v2.0.0 compiler
└── images/
    ├── favicon.svg       # Brand SVG favicon
    ├── og-image.png      # Open Graph preview image
    ├── logo.jpg          # Brand logo
    ├── hero.jpg          # README hero preview
    ├── generator.jpg     # README generator preview
    ├── megaunzipper-view.jpg # README PHP panel preview
    └── btn-download.png  # README CTA button
```

---

## 📜 License

Released under the **GNU General Public License v3.0** ([LICENSE](LICENSE)).  
Engineered by **Maciej Łukasik** — [megadesign.pl](https://megadesign.pl)
