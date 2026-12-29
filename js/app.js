/**
 * MegaUnzipper Pro v2.0.0 — Frontend Controller (Pure JS)
 */
(function () {
  'use strict';

  var uiStrings = {
    pl: {
      nav_how: 'Jak to działa',
      nav_generator: 'Generator',
      nav_features: 'Możliwości',
      nav_req: 'Wymagania',
      hero_badge: 'Wersja 2.0 — 100% lokalny generator w przeglądarce',
      hero_title_1: 'Rozpakowuj archiwa i instaluj CMS',
      hero_title_2: 'bezpośrednio na serwerze w sekundę',
      hero_subtitle: 'Zamiast wgrywać tysiące plików przez wolne FTP, wygeneruj jeden zabezpieczony plik PHP. Rozpakuj paczkę ZIP, ustaw CHMOD lub zainstaluj WordPress / PrestaShop jednym kliknięciem — a po pracy usuń skrypt jednym przyciskiem.',
      hero_cms_label: 'Automatyczna instalacja 1-kliknięciem',
      hero_btn_start: 'Wygeneruj unzipper_pro.php',
      hero_btn_how: 'Jak tego użyć?',
      trust_1: 'Brak wysyłania haseł na serwer (Bcrypt lokalnie)',
      trust_2: 'Auto-samozniszczenie po czasie',
      trust_3: 'ZIP · TAR.GZ · RAR · 7z',
      steps_title: 'Jak to działa w 3 prostych krokach',
      steps_sub: 'Cały proces zajmuje mniej niż minutę — nie wymaga konsoli SSH ani dodatkowych narzędzi.',
      step1_title: 'Skonfiguruj i pobierz',
      step1_desc: 'Ustaw własny login, hasło oraz język w generatorze poniżej i pobierz gotowy, zahashowany plik <code>unzipper_pro.php</code>.',
      step2_title: 'Wgraj na swój serwer',
      step2_desc: 'Prześlij <code>unzipper_pro.php</code> (oraz np. paczkę <code>.zip</code>) przez FTP do katalogu na hostingu, w którym chcesz pracować.',
      step3_title: 'Rozpakuj i usuń skrypt',
      step3_desc: 'Otwórz plik w przeglądarce, zaloguj się, wykonaj operację i kliknij <strong>Samozniszczenie</strong> — skrypt posprząta po sobie wszystkie ślady.',
      gen_title: 'Generator pliku unzipper_pro.php',
      gen_sub: 'Ustawienia są wstrzykiwane bezpośrednio w przeglądarce. Twoje hasło jest zamieniane na bezpieczny hash Bcrypt zanim pobierzesz plik.',
      sec_auth: '1. Dane logowania do panelu PHP',
      lbl_user: 'Nazwa użytkownika',
      lbl_script_lang: 'Język interfejsu PHP',
      lbl_pass: 'Hasło dostępu',
      hint_pass: 'Zapisz to hasło przed pobraniem — w pliku PHP zapisany zostanie wyłącznie jego skrót Bcrypt.',
      alert_weak_pass: 'Uwaga: to hasło jest krótkie lub zbyt proste. Zalecamy użycie minimum 10 znaków lub przycisku losowania.',
      sec_expiry: '2. Auto-samozniszczenie (Dead Man\'s Switch)',
      lbl_lifetime: 'Automatycznie usuń plik z serwera po:',
      opt_1h: '1 godzina (najbezpieczniej)',
      opt_6h: '6 godzin',
      opt_12h: '12 godzin',
      opt_24h: '24 godziny (zalecane)',
      opt_48h: '48 godzin',
      opt_7d: '7 dni',
      opt_never: 'Nigdy nie usuwaj (niezalecane)',
      alert_no_expiry: 'Wyłączenie samozniszczenia oznacza, że zapomniany plik pozostanie na serwerze na stałe. Pamiętaj o ręcznym usunięciu po pracy.',
      sec_hardening: '3. Zabezpieczenia i opcje dodatkowe',
      opt_bf_title: 'Ochrona Brute-Force (po IP)',
      opt_bf_desc: 'Blokuje adres IP na 15 minut po 5 nieudanych próbach logowania.',
      opt_safe_title: 'Bezpieczna ekstrakcja (Safe Extraction)',
      opt_safe_desc: 'Chroni przed przypadkowym nadpisaniem plików .htaccess, .env i .php we wszystkich formatach.',
      opt_info_title: 'Zakładka „Parametry serwera PHP”',
      opt_info_desc: 'Dodaje w panelu podgląd na żywo limitów RAM, czasu wykonania i rozszerzeń PHP.',
      opt_ssl_title: 'Wymuś połączenie HTTPS (SSL)',
      opt_ssl_desc: 'Automatycznie przekierowuje na HTTPS — włącz, jeśli domena docelowa ma certyfikat SSL.',
      opt_log_title: 'Chroniony dziennik zdarzeń (Audit Log)',
      opt_log_desc: 'Zapisuje log operacji w chronionym katalogu .sessions/ (usuwany przy samozniszczeniu).',
      lbl_hash: 'Wygenerowany hash Bcrypt (lokalnie)',
      chk_1: 'Izolacja katalogu (ochrona Path Traversal & Zip Slip)',
      chk_2: 'Autoryzacja wszystkich endpointów + token CSRF',
      chk_3: 'Blokada .sessions/.htaccess + regeneracja sesji',
      chk_4: 'Zero zewnętrznych fontów i CDN (no-referrer, noindex)',
      btn_download_php: 'Pobierz unzipper_pro.php',
      btn_copy_php: 'Kopiuj kod PHP',
      btn_copied: 'Skopiowano!',
      btn_preview_show: 'Pokaż podgląd kodu PHP',
      btn_preview_hide: 'Ukryj podgląd kodu PHP',
      btn_hide: 'Ukryj',
      feat_title: 'Co potrafi wygenerowany skrypt?',
      feat_sub: 'Wszystkie podstawowe zadania webmasterskie w jednym lekkim pliku PHP.',
      f1_title: 'Błyskawiczna ekstrakcja',
      f1_desc: 'Rozpakowuj archiwa ZIP, TAR.GZ, RAR i 7z z paskiem postępu i wyborem trybu nadpisywania plików.',
      f2_title: 'Rekurencyjny CHMOD',
      f2_desc: 'Naprawiaj uprawnienia dla całego drzewa katalogów (np. 755 foldery / 644 pliki) za pomocą wygodnej matrycy.',
      f3_title: 'Szybka kompresja ZIP',
      f3_desc: 'Spakuj dowolny podfolder lub całą stronę do nowego archiwum ZIP bezpośrednio na dysku hostingu.',
      f4_title: 'Instalator CMS 1-kliknięciem',
      f4_desc: 'Pobierz i rozpakuj aktualne wydania WordPress, PrestaShop, Joomla, Drupal, Nextcloud, phpMyAdmin, Adminer i innych.',
      f5_title: 'Pobieranie z zewnętrznego URL',
      f5_desc: 'Ściągaj duże archiwa prosto z innego serwera na swój hosting z pełną weryfikacją SSL.',
      f6_title: 'Samozniszczenie i higiena',
      f6_desc: 'Zegar bezpieczeństwa automatycznie skasuje skrypt, folder sesji i logi po wybranym czasie lub na jedno kliknięcie.',
      req_title: 'Zalecane wymagania hostingu',
      req_sub: 'Skrypt działa na standardowych hostingach współdzielonych — bez dostępu do <code>shell_exec</code>.',
      tbl_param: 'Parametr',
      tbl_rec: 'Zalecane',
      tbl_why: 'Po co?',
      req_enabled: 'Włączone',
      req_php: 'Szybkość i bezpieczeństwo',
      req_zip: 'Obsługa plików .zip',
      req_zlib: 'Dekompresja strumieni',
      req_mem: 'Duże paczki (256M+ lepiej)',
      req_time: 'Tysiące małych plików',
      sec_box_title: 'Zabezpieczenia wbudowane w v2.0',
      sec_box_sub: 'Pamiętaj: skrypt jest narzędziem tymczasowym — po zakończeniu prac zawsze użyj przycisku samozniszczenia.',
      s1_t: 'Hashowanie Bcrypt + blokada IP',
      s1_d: 'Hasło nie jest zapisane jawnym tekstem, a nieudane próby logowania są limitowane per adres IP.',
      s2_t: 'Pełna izolacja katalogu (Anti Zip-Slip)',
      s2_d: 'Blokada ścieżek <code>../</code>, symlinków oraz ochrona <code>.htaccess</code> / <code>.env</code> / <code>.php</code> dla wszystkich formatów.',
      s3_t: 'Chroniony folder .sessions',
      s3_d: 'Automatyczny plik <code>.htaccess</code> blokuje dostęp z przeglądarki do sesji, logów i plików tymczasowych.',
      s4_t: 'Brak wycieku adresu i brak indeksowania',
      s4_d: 'Wyłącznie fonty systemowe, nagłówki <code>no-referrer</code>, <code>X-Frame-Options: DENY</code> oraz <code>noindex</code>.',
      footer_by: 'Autor: Maciej Łukasik',
      str_strong: 'Silne',
      str_medium: 'Średnie',
      str_weak: 'Słabe',
      toast_pass_copied: 'Skopiowano hasło do schowka!',
      toast_code_copied: 'Skopiowano kod PHP do schowka!',
      toast_downloaded: 'Pobrano plik unzipper_pro.php!',
      toast_new_pass: 'Wygenerowano nowe silne hasło.',
      toast_empty_pass: 'Wpisz hasło przed pobraniem skryptu.'
    },
    en: {
      nav_how: 'How it works',
      nav_generator: 'Generator',
      nav_features: 'Features',
      nav_req: 'Requirements',
      hero_badge: 'Version 2.0 — 100% client-side browser generator',
      hero_title_1: 'Extract archives & deploy CMS',
      hero_title_2: 'directly on your server in seconds',
      hero_subtitle: 'Skip uploading thousands of files over slow FTP. Generate a single hardened PHP file to unzip archives, fix CHMOD permissions, or deploy WordPress / PrestaShop in one click — then self-destruct when done.',
      hero_cms_label: 'Supported 1-Click Auto-Deployments',
      hero_btn_start: 'Generate unzipper_pro.php',
      hero_btn_how: 'How does it work?',
      trust_1: 'Passwords never leave your browser (local Bcrypt)',
      trust_2: 'Automatic self-destruction timer',
      trust_3: 'ZIP · TAR.GZ · RAR · 7z',
      steps_title: 'How it works in 3 simple steps',
      steps_sub: 'The whole process takes under a minute — no SSH console or extra tools required.',
      step1_title: 'Configure & download',
      step1_desc: 'Set your username, password, and language below, then download your ready-to-use <code>unzipper_pro.php</code> file.',
      step2_title: 'Upload to your server',
      step2_desc: 'Upload <code>unzipper_pro.php</code> (along with your <code>.zip</code> archive) via FTP to the target directory on your hosting.',
      step3_title: 'Extract & self-destruct',
      step3_desc: 'Open the file in your browser, log in, run your tasks, and click <strong>Self-Destruct</strong> to wipe all traces.',
      gen_title: 'unzipper_pro.php Generator',
      gen_sub: 'All settings are compiled directly inside your browser. Your password is converted into a secure Bcrypt hash before download.',
      sec_auth: '1. PHP Panel Login Credentials',
      lbl_user: 'Username',
      lbl_script_lang: 'PHP Interface Language',
      lbl_pass: 'Access Password',
      hint_pass: 'Save this password before downloading — only its Bcrypt hash is embedded in the PHP file.',
      alert_weak_pass: 'Warning: this password is short or weak. We recommend at least 10 characters or clicking the randomize button.',
      sec_expiry: '2. Auto Self-Destruct (Dead Man\'s Switch)',
      lbl_lifetime: 'Automatically delete script from server after:',
      opt_1h: '1 hour (safest)',
      opt_6h: '6 hours',
      opt_12h: '12 hours',
      opt_24h: '24 hours (recommended)',
      opt_48h: '48 hours',
      opt_7d: '7 days',
      opt_never: 'Never delete (not recommended)',
      alert_no_expiry: 'Disabling self-destruction means a forgotten script stays on your server permanently. Remember to delete it manually.',
      sec_hardening: '3. Security & Extra Options',
      opt_bf_title: 'Brute-Force Protection (per IP)',
      opt_bf_desc: 'Locks out an IP address for 15 minutes after 5 failed login attempts.',
      opt_safe_title: 'Safe Extraction Shield',
      opt_safe_desc: 'Prevents accidental overwriting of .htaccess, .env, and .php files across all archive formats.',
      opt_info_title: 'Live “PHP Server Parameters” Tab',
      opt_info_desc: 'Adds a live diagnostics view showing RAM limit, execution timeout, and PHP extensions.',
      opt_ssl_title: 'Enforce HTTPS (SSL)',
      opt_ssl_desc: 'Automatically redirects to HTTPS — enable if your target domain has an SSL certificate.',
      opt_log_title: 'Protected Audit Log',
      opt_log_desc: 'Logs operations inside the protected .sessions/ folder (wiped automatically on self-destruct).',
      lbl_hash: 'Generated Bcrypt Hash (local)',
      chk_1: 'Directory jail (Path Traversal & Zip Slip protection)',
      chk_2: 'Authentication on all endpoints + CSRF token',
      chk_3: 'Protected .sessions/.htaccess + session regeneration',
      chk_4: 'Zero external fonts or CDNs (no-referrer, noindex)',
      btn_download_php: 'Download unzipper_pro.php',
      btn_copy_php: 'Copy PHP Code',
      btn_copied: 'Copied!',
      btn_preview_show: 'Show PHP Code Preview',
      btn_preview_hide: 'Hide PHP Code Preview',
      btn_hide: 'Hide',
      feat_title: 'What can the generated script do?',
      feat_sub: 'Every essential webmaster operation packed into one lightweight PHP file.',
      f1_title: 'Lightning-Fast Extraction',
      f1_desc: 'Extract ZIP, TAR.GZ, RAR, and 7z archives with live progress tracking and overwrite controls.',
      f2_title: 'Recursive CHMOD',
      f2_desc: 'Fix directory and file permissions across your entire folder tree (e.g. 755 / 644) with a visual matrix.',
      f3_title: 'Fast ZIP Compression',
      f3_desc: 'Pack any subfolder or your entire website into a new ZIP backup directly on the server.',
      f4_title: '1-Click CMS Installer',
      f4_desc: 'Download and deploy up-to-date WordPress, PrestaShop, Joomla, Drupal, Nextcloud, phpMyAdmin, Adminer, and more.',
      f5_title: 'Remote URL Downloader',
      f5_desc: 'Pull large archives straight from another server to your hosting with full SSL verification.',
      f6_title: 'Self-Destruct & Cleanup',
      f6_desc: 'The countdown timer automatically removes the script, session folder, and logs — or trigger it in one click.',
      req_title: 'Recommended Hosting Requirements',
      req_sub: 'Works out-of-the-box on standard shared hosting — no <code>shell_exec</code> needed.',
      tbl_param: 'Parameter',
      tbl_rec: 'Recommended',
      tbl_why: 'Why?',
      req_enabled: 'Enabled',
      req_php: 'Speed & security',
      req_zip: 'Native .zip support',
      req_zlib: 'Stream decompression',
      req_mem: 'Large archives (256M+ ideal)',
      req_time: 'Thousands of small files',
      sec_box_title: 'Built-in Security in v2.0',
      sec_box_sub: 'Remember: this is a temporary deployment tool — always click Self-Destruct once you finish.',
      s1_t: 'Bcrypt Hashing + IP Rate-Limit',
      s1_d: 'Passwords are never stored in plain text, and failed login attempts are throttled per IP address.',
      s2_t: 'Strict Directory Jail (Anti Zip-Slip)',
      s2_d: 'Blocks <code>../</code> traversal, symlinks, and protects <code>.htaccess</code> / <code>.env</code> / <code>.php</code> across all formats.',
      s3_t: 'Locked-Down .sessions Directory',
      s3_d: 'Auto-generated <code>.htaccess</code> blocks web access to session files, audit logs, and temporary downloads.',
      s4_t: 'Zero URL Leakage & No Indexing',
      s4_d: 'System fonts only, <code>no-referrer</code>, <code>X-Frame-Options: DENY</code>, and <code>noindex</code> headers.',
      footer_by: 'Designed by Maciej Lukasik',
      str_strong: 'Strong',
      str_medium: 'Medium',
      str_weak: 'Weak',
      toast_pass_copied: 'Password copied to clipboard!',
      toast_code_copied: 'PHP code copied to clipboard!',
      toast_downloaded: 'Downloaded unzipper_pro.php!',
      toast_new_pass: 'Generated a new strong password.',
      toast_empty_pass: 'Please enter a password before downloading.'
    }
  };

  var state = {
    uiLang: 'pl',
    passwordHash: '',
    isHashing: false,
    previewOpen: false
  };

  var els = {};
  var hashTimer = null;
  var toastTimer = null;

  function generateStrongPassword(length) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*-_';
    var arr = new Uint32Array(length);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (var i = 0; i < length; i++) {
        arr[i] = Math.floor(Math.random() * 4294967295);
      }
    }
    var out = '';
    for (var j = 0; j < length; j++) {
      out += chars.charAt(arr[j] % chars.length);
    }
    return out;
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove('show');
    }, 2600);
  }

  function t(key) {
    var dict = uiStrings[state.uiLang] || uiStrings.pl;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function applyUiLanguage(lang) {
    state.uiLang = lang === 'en' ? 'en' : 'pl';
    document.documentElement.lang = state.uiLang;

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === state.uiLang);
    });

    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var key = node.getAttribute('data-i18n');
      var val = t(key);
      if (val.indexOf('<') !== -1) {
        node.innerHTML = val;
      } else {
        node.textContent = val;
      }
    });

    updatePasswordStrength(els.rawPassword.value);
    updatePreviewButtonText();
  }

  function updatePasswordStrength(pass) {
    var score = 0;
    if (pass.length >= 10) score++;
    if (pass.length >= 14) score++;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    var isCommon = /^(password|admin|123456|qwerty|megaunzipper|test|root)$/i.test(pass.trim());
    var badge = els.passwordStrengthBadge;
    badge.className = 'strength-badge';

    if (isCommon || pass.length < 8 || score <= 2) {
      badge.classList.add('strength-weak');
      badge.textContent = t('str_weak');
      els.weakPassAlert.classList.remove('hidden');
    } else if (score <= 3) {
      badge.classList.add('strength-medium');
      badge.textContent = t('str_medium');
      els.weakPassAlert.classList.add('hidden');
    } else {
      badge.classList.add('strength-strong');
      badge.textContent = t('str_strong');
      els.weakPassAlert.classList.add('hidden');
    }
  }

  function getConfigs() {
    return {
      adminUser: els.adminUser.value.trim() || 'admin',
      passwordHash: state.passwordHash,
      maxLifetimeSeconds: Number(els.maxLifetimeSeconds.value),
      enableBruteForceProtection: els.enableBruteForceProtection.checked,
      maxFailedAttempts: 5,
      enableServerInfoTab: els.enableServerInfoTab.checked,
      enableSafeExtraction: els.enableSafeExtraction.checked,
      enforceSsl: els.enforceSsl.checked,
      logActions: els.logActions.checked,
      selectedLanguage: els.selectedLanguage.value
    };
  }

  function computeHashNow(rawPassword) {
    if (!rawPassword) {
      state.passwordHash = '';
      els.hashPreview.textContent = '—';
      els.hashStatus.textContent = '—';
      updateCodeOutputs();
      return;
    }

    if (!window.bcrypt) {
      els.hashStatus.textContent = 'ERR';
      return;
    }

    try {
      var salt = window.bcrypt.genSaltSync(10);
      var hash = window.bcrypt.hashSync(rawPassword, salt);
      state.passwordHash = hash.replace(/^\$2[ab]\$/, '$2y$');
      els.hashPreview.textContent = state.passwordHash;
      els.hashStatus.textContent = 'OK';
    } catch (e) {
      els.hashStatus.textContent = 'ERR';
    } finally {
      state.isHashing = false;
      updateCodeOutputs();
    }
  }

  function scheduleHash(rawPassword) {
    state.isHashing = true;
    els.hashStatus.textContent = '...';
    if (hashTimer) clearTimeout(hashTimer);
    hashTimer = setTimeout(function () {
      computeHashNow(rawPassword);
    }, 260);
  }

  function updateCodeOutputs() {
    var code = window.generateMegaUnzipperPhp(getConfigs());
    var kb = Math.round(new Blob([code]).size / 1024);
    els.fileSizeEstimate.textContent = 'v2.0.0 • ~' + kb + ' KB • Single-file PHP';
    if (state.previewOpen) {
      els.codePreviewContent.textContent = code;
    }
  }

  function updatePreviewButtonText() {
    var span = els.btnTogglePreview.querySelector('span');
    if (span) {
      span.textContent = state.previewOpen ? t('btn_preview_hide') : t('btn_preview_show');
    }
  }

  function init() {
    els = {
      adminUser: document.getElementById('adminUser'),
      selectedLanguage: document.getElementById('selectedLanguage'),
      rawPassword: document.getElementById('rawPassword'),
      passwordStrengthBadge: document.getElementById('passwordStrengthBadge'),
      weakPassAlert: document.getElementById('weakPassAlert'),
      btnTogglePass: document.getElementById('btnTogglePass'),
      btnRandomPass: document.getElementById('btnRandomPass'),
      btnCopyPass: document.getElementById('btnCopyPass'),
      maxLifetimeSeconds: document.getElementById('maxLifetimeSeconds'),
      expiryAlert: document.getElementById('expiryAlert'),
      enableBruteForceProtection: document.getElementById('enableBruteForceProtection'),
      enableSafeExtraction: document.getElementById('enableSafeExtraction'),
      enableServerInfoTab: document.getElementById('enableServerInfoTab'),
      enforceSsl: document.getElementById('enforceSsl'),
      logActions: document.getElementById('logActions'),
      hashPreview: document.getElementById('hashPreview'),
      hashStatus: document.getElementById('hashStatus'),
      fileSizeEstimate: document.getElementById('fileSizeEstimate'),
      btnDownloadPhp: document.getElementById('btnDownloadPhp'),
      btnCopyPhp: document.getElementById('btnCopyPhp'),
      btnCopyLabel: document.getElementById('btnCopyLabel'),
      btnTogglePreview: document.getElementById('btnTogglePreview'),
      btnClosePreview: document.getElementById('btnClosePreview'),
      codePreviewPanel: document.getElementById('codePreviewPanel'),
      codePreviewContent: document.getElementById('codePreviewContent'),
      toast: document.getElementById('toast')
    };

    // Language buttons
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyUiLanguage(btn.getAttribute('data-lang'));
      });
    });

    // Generate strong default password on load
    var initialPass = generateStrongPassword(16);
    els.rawPassword.value = initialPass;
    updatePasswordStrength(initialPass);
    computeHashNow(initialPass);

    // Password controls
    els.rawPassword.addEventListener('input', function () {
      updatePasswordStrength(els.rawPassword.value);
      scheduleHash(els.rawPassword.value);
    });

    els.btnTogglePass.addEventListener('click', function () {
      els.rawPassword.type = els.rawPassword.type === 'password' ? 'text' : 'password';
    });

    els.btnRandomPass.addEventListener('click', function () {
      var pass = generateStrongPassword(16);
      els.rawPassword.value = pass;
      els.rawPassword.type = 'text';
      updatePasswordStrength(pass);
      computeHashNow(pass);
      showToast(t('toast_new_pass'));
    });

    els.btnCopyPass.addEventListener('click', function () {
      if (!els.rawPassword.value) return;
      navigator.clipboard.writeText(els.rawPassword.value).then(function () {
        showToast(t('toast_pass_copied'));
      });
    });

    // Form change listeners
    [
      els.adminUser,
      els.selectedLanguage,
      els.maxLifetimeSeconds,
      els.enableBruteForceProtection,
      els.enableSafeExtraction,
      els.enableServerInfoTab,
      els.enforceSsl,
      els.logActions
    ].forEach(function (input) {
      input.addEventListener('change', function () {
        els.expiryAlert.classList.toggle('hidden', Number(els.maxLifetimeSeconds.value) !== 0);
        updateCodeOutputs();
      });
      if (input.tagName === 'INPUT' && input.type === 'text') {
        input.addEventListener('input', updateCodeOutputs);
      }
    });

    // Preview toggle
    function setPreview(open) {
      state.previewOpen = open;
      els.codePreviewPanel.classList.toggle('hidden', !open);
      updatePreviewButtonText();
      if (open) {
        updateCodeOutputs();
        els.codePreviewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    els.btnTogglePreview.addEventListener('click', function () {
      setPreview(!state.previewOpen);
    });

    els.btnClosePreview.addEventListener('click', function () {
      setPreview(false);
    });

    // Download PHP
    els.btnDownloadPhp.addEventListener('click', function () {
      if (!els.rawPassword.value.trim()) {
        showToast(t('toast_empty_pass'));
        els.rawPassword.focus();
        return;
      }
      if (state.isHashing || !state.passwordHash) {
        computeHashNow(els.rawPassword.value);
      }
      var code = window.generateMegaUnzipperPhp(getConfigs());
      var blob = new Blob([code], { type: 'application/x-httpd-php;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'unzipper_pro.php';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(t('toast_downloaded'));
    });

    // Copy PHP
    els.btnCopyPhp.addEventListener('click', function () {
      if (!els.rawPassword.value.trim()) {
        showToast(t('toast_empty_pass'));
        els.rawPassword.focus();
        return;
      }
      if (state.isHashing || !state.passwordHash) {
        computeHashNow(els.rawPassword.value);
      }
      var code = window.generateMegaUnzipperPhp(getConfigs());
      navigator.clipboard.writeText(code).then(function () {
        els.btnCopyLabel.textContent = t('btn_copied');
        showToast(t('toast_code_copied'));
        setTimeout(function () {
          els.btnCopyLabel.textContent = t('btn_copy_php');
        }, 1800);
      });
    });

    // Mobile menu toggle
    var btnMobileMenu = document.getElementById('btnMobileMenu');
    var mobileNavDrawer = document.getElementById('mobileNavDrawer');
    if (btnMobileMenu && mobileNavDrawer) {
      btnMobileMenu.addEventListener('click', function () {
        var isHidden = mobileNavDrawer.classList.toggle('hidden');
        btnMobileMenu.setAttribute('aria-expanded', String(!isHidden));
      });
      mobileNavDrawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          mobileNavDrawer.classList.add('hidden');
          btnMobileMenu.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Apply initial language (Polish default)
    applyUiLanguage('pl');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
