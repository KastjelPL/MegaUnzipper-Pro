/**
 * MegaUnzipper Pro v2.0.0 — Hardened PHP Script Template Generator
 * Pure browser JS, zero Node.js dependencies.
 */
(function (global) {
  'use strict';

  function escapePhpSingle(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'");
  }

  function generateMegaUnzipperPhp(configs) {
    var adminUser = escapePhpSingle(configs.adminUser || 'admin');
    var passwordHash = escapePhpSingle(configs.passwordHash || '');
    var maxLifetimeSeconds = Number(configs.maxLifetimeSeconds) || 0;
    var enableBruteForceProtection = !!configs.enableBruteForceProtection;
    var maxFailedAttempts = Number(configs.maxFailedAttempts) || 5;
    var enableServerInfoTab = !!configs.enableServerInfoTab;
    var enableSafeExtraction = !!configs.enableSafeExtraction;
    var enforceSsl = !!configs.enforceSsl;
    var logActions = !!configs.logActions;
    var selectedLanguage = configs.selectedLanguage || 'pl';

    var packs = global.MEGA_LANGUAGE_PACKS || {};
    var langPack = packs[selectedLanguage] || packs.en || {};

    var phpLangArray = Object.keys(langPack)
      .map(function (key) {
        return "        '" + escapePhpSingle(key) + "' => '" + escapePhpSingle(langPack[key]) + "'";
      })
      .join(",\n");

    return `<?php
/**
 * MegaUnzipper Pro — Secure Webmaster Toolkit
 * Engineered by Maciej Lukasik | https://megadesign.pl
 *
 * Generated locally via https://megaunzipper.megadesign.pl
 * @version 2.0.0
 * @license GNU GPL v3
 *
 * Active Hardening Profile:
 * - Dead Man's Switch: ${maxLifetimeSeconds > 0 ? maxLifetimeSeconds + 's lifetime' : 'Disabled'}
 * - IP Brute-Force Lockout: ${enableBruteForceProtection ? maxFailedAttempts + ' attempts / 15m lock' : 'Disabled'}
 * - Safe Extraction Shield: ${enableSafeExtraction ? 'Enabled (all archive formats)' : 'Disabled'}
 * - HTTPS Enforcement: ${enforceSsl ? 'Enabled (301 redirect)' : 'Standard'}
 * - Protected Audit Log: ${logActions ? 'Enabled (.sessions/.unzip_audit_log.txt)' : 'Disabled'}
 * - Live Server Info Tab: ${enableServerInfoTab ? 'Enabled' : 'Disabled'}
 */

// ==========================================
// SECURITY HEADERS & PRIVACY
// ==========================================
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'");
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

$is_https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443)
    || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https');

${enforceSsl ? `// ==========================================
// HTTPS ENFORCER
// ==========================================
if (!$is_https) {
    $host = preg_replace('/[^a-zA-Z0-9.\\-:]/', '', $_SERVER['HTTP_HOST'] ?? '');
    $uri = $_SERVER['REQUEST_URI'] ?? '/';
    header('Location: https://' . $host . $uri, true, 301);
    exit;
}
` : ''}
// ==========================================
// SECURE SESSION DIRECTORY INITIALIZATION
// ==========================================
function ensureSecureSessionDir() {
    $sess_dir = __DIR__ . '/.sessions';
    if (!is_dir($sess_dir)) {
        if (!@mkdir($sess_dir, 0700, true)) {
            @mkdir($sess_dir, 0750, true);
        }
    }
    if (is_dir($sess_dir)) {
        $htaccess = $sess_dir . '/.htaccess';
        if (!file_exists($htaccess)) {
            $rules = "<IfModule mod_authz_core.c>\\nRequire all denied\\n</IfModule>\\n<IfModule !mod_authz_core.c>\\nOrder allow,deny\\nDeny from all\\n</IfModule>\\n";
            @file_put_contents($htaccess, $rules);
        }
        $index_php = $sess_dir . '/index.php';
        if (!file_exists($index_php)) {
            @file_put_contents($index_php, "<?php http_response_code(403); exit;\\n");
        }
    }
    return $sess_dir;
}

$sess_dir = ensureSecureSessionDir();

if (session_status() === PHP_SESSION_NONE) {
    if (is_dir($sess_dir) && is_writable($sess_dir)) {
        ini_set('session.save_path', $sess_dir);
    }
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_strict_mode', '1');
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $is_https,
            'httponly' => true,
            'samesite' => 'Strict'
        ]);
    } elseif ($is_https) {
        ini_set('session.cookie_secure', '1');
    }
    session_start();
}

// ==========================================
// CONFIGURATION & AUTHENTICATION CORE
// ==========================================
define('AUTH_USER', '${adminUser}');
define('AUTH_PASS_HASH', '${passwordHash}');
define('VERSION', '2.0.0');
define('SAFE_EXTRACTION_ENABLED', ${enableSafeExtraction ? 'true' : 'false'});

${logActions ? `// ==========================================
// PROTECTED SECURITY AUDIT LOGGER
// ==========================================
function logSecurityEvent($action, $details = '') {
    $sess_dir = ensureSecureSessionDir();
    $logFile = $sess_dir . '/.unzip_audit_log.txt';
    $timestamp = date('Y-m-d H:i:s');
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN';
    $clean_details = str_replace(["\\r", "\\n"], ' ', (string)$details);
    $entry = "[$timestamp] [IP: $ip] [ACTION: $action] $clean_details" . PHP_EOL;
    @file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);
}
` : 'function logSecurityEvent($action, $details = "") {}'}
// ==========================================
// MULTILINGUAL ENGINE
// ==========================================
$lang = '${selectedLanguage}';

$translations = [
    '${selectedLanguage}' => [
${phpLangArray}
    ]
];

function __($key) {
    global $translations, $lang;
    return isset($translations[$lang][$key]) ? $translations[$lang][$key] : $key;
}

function isAjaxRequest() {
    return (isset($_POST['ajax']) && $_POST['ajax'] === '1')
        || (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest');
}

function respondOperation($status, $message, $details = [], $timestart = null) {
    $elapsed = $timestart ? round(microtime(true) - $timestart, 2) : 0;
    if (isAjaxRequest()) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'status' => $status,
            'title' => $status === 'success' ? __('op_success') : __('op_error'),
            'message' => (string)$message,
            'details' => $details,
            'time' => $elapsed
        ]);
        exit;
    }
    if (session_status() !== PHP_SESSION_ACTIVE) {
        @session_start();
    }
    $_SESSION['flash_status'] = [
        'type' => $status,
        'message' => (string)$message,
        'details' => $details,
        'time' => $elapsed
    ];
    header('Location: ' . strtok($_SERVER['PHP_SELF'], '?'));
    exit;
}

function redirectSelf() {
    header('Location: ' . strtok($_SERVER['PHP_SELF'], '?'));
    exit;
}

function writeProgress($current, $total, $status, $task_id = 'default', $unit = 'files') {
    $progress_dir = ensureSecureSessionDir();
    $safe_id = preg_replace('/[^a-zA-Z0-9_\\-]/', '', $task_id) ?: 'default';
    $progress_file = $progress_dir . '/.progress_' . $safe_id . '.json';
    $percent = $total > 0 ? min(100, round(($current / $total) * 100)) : 0;
    @file_put_contents($progress_file, json_encode([
        'current' => $current,
        'total' => $total,
        'status' => $status,
        'unit' => $unit,
        'percent' => $percent
    ]), LOCK_EX);
}

function clearProgress($task_id = 'default') {
    $safe_id = preg_replace('/[^a-zA-Z0-9_\\-]/', '', $task_id) ?: 'default';
    $progress_file = __DIR__ . '/.sessions/.progress_' . $safe_id . '.json';
    if (file_exists($progress_file)) {
        @unlink($progress_file);
    }
}

function deleteDirectory($dirPath) {
    if (!is_dir($dirPath)) return false;
    $objects = scandir($dirPath);
    if ($objects === false) return false;
    foreach ($objects as $object) {
        if ($object !== '.' && $object !== '..') {
            $full = $dirPath . DIRECTORY_SEPARATOR . $object;
            if (is_dir($full) && !is_link($full)) {
                deleteDirectory($full);
            } else {
                @unlink($full);
            }
        }
    }
    return @rmdir($dirPath);
}

function selfDestructCleanup() {
    deleteDirectory(__DIR__ . '/.sessions');
    $legacy_log = __DIR__ . '/.unzip_audit_log.txt';
    if (file_exists($legacy_log)) {
        @unlink($legacy_log);
    }
}

function parseIniBytes($val) {
    $val = trim((string)$val);
    if ($val === '' || $val === '-1') return -1;
    $last = strtolower($val[strlen($val) - 1]);
    $num = (float)$val;
    switch ($last) {
        case 'g': $num *= 1024;
        case 'm': $num *= 1024;
        case 'k': $num *= 1024;
    }
    return (int)$num;
}

function formatBytes($bytes) {
    $bytes = (float)$bytes;
    if ($bytes <= 0) return '0 B';
    $units = ['B', 'KB', 'MB', 'GB'];
    $i = min(count($units) - 1, (int)floor(log($bytes, 1024)));
    return round($bytes / pow(1024, $i), 2) . ' ' . $units[$i];
}

function formatSymbolicPerms($perms) {
    $info = (($perms & 0x4000) === 0x4000) ? 'd' : '-';
    $flags = [0x0100 => 'r', 0x0080 => 'w', 0x0040 => 'x', 0x0020 => 'r', 0x0010 => 'w', 0x0008 => 'x', 0x0004 => 'r', 0x0002 => 'w', 0x0001 => 'x'];
    foreach ($flags as $bit => $ch) {
        $info .= ($perms & $bit) ? $ch : '-';
    }
    return $info;
}

function validateChmodValue($val, $fallback) {
    $val = trim((string)$val);
    return preg_match('/^[0-7]{3}$/', $val) ? $val : $fallback;
}

function countFilesRecursive($dir) {
    if (!is_dir($dir)) return 0;
    $count = 0;
    try {
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );
        foreach ($iterator as $item) {
            if ($item->isFile()) $count++;
        }
    } catch (Exception $e) {
        $count = count(glob($dir . '/*') ?: []);
    }
    return $count;
}

// ==========================================
// SSRF-PROTECTED EXTERNAL URL VALIDATION
// ==========================================
function isSafeExternalUrl($url) {
    $url = trim((string)$url);
    if (!filter_var($url, FILTER_VALIDATE_URL)) return false;
    $parsed = parse_url($url);
    if (empty($parsed['scheme']) || empty($parsed['host'])) return false;
    $scheme = strtolower($parsed['scheme']);
    if ($scheme !== 'http' && $scheme !== 'https') return false;
    $host = trim($parsed['host'], '[]');
    if (strtolower($host) === 'localhost') return false;

    $ips = [];
    if (filter_var($host, FILTER_VALIDATE_IP)) {
        $ips[] = $host;
    } else {
        $records = @dns_get_record($host, DNS_A | DNS_AAAA);
        if (is_array($records)) {
            foreach ($records as $rec) {
                if (!empty($rec['ip'])) $ips[] = $rec['ip'];
                if (!empty($rec['ipv6'])) $ips[] = $rec['ipv6'];
            }
        }
        if (empty($ips)) {
            $fallback = @gethostbyname($host);
            if ($fallback && $fallback !== $host) $ips[] = $fallback;
        }
    }
    if (empty($ips)) return false;
    foreach ($ips as $ip) {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            return false;
        }
    }
    return true;
}

function downloadFile($url, $destination_path, $task_id = 'default') {
    $url = trim($url);
    if (!isSafeExternalUrl($url)) {
        return 'Blocked or invalid URL (only public HTTP/HTTPS URLs are allowed).';
    }

    $safe_dest = securePath($destination_path, true);
    $dest_dir = dirname($safe_dest);
    if (!is_dir($dest_dir)) @mkdir($dest_dir, 0755, true);
    writeProgress(0, 100, 'downloading', $task_id, 'bytes');

    $fp_out = @fopen($safe_dest, 'wb');
    if (!$fp_out) return 'Cannot open local file for writing.';

    if (extension_loaded('curl')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_FILE, $fp_out);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_MAXREDIRS, 5);
        curl_setopt($ch, CURLOPT_PROTOCOLS, CURLPROTO_HTTP | CURLPROTO_HTTPS);
        curl_setopt($ch, CURLOPT_REDIR_PROTOCOLS, CURLPROTO_HTTP | CURLPROTO_HTTPS);
        curl_setopt($ch, CURLOPT_USERAGENT, 'MegaUnzipperPro/2.0');
        curl_setopt($ch, CURLOPT_NOPROGRESS, false);
        curl_setopt($ch, CURLOPT_PROGRESSFUNCTION, function($clientp, $download_size, $downloaded) use ($task_id) {
            if ($download_size > 0) {
                writeProgress((int)$downloaded, (int)$download_size, 'downloading', $task_id, 'bytes');
            }
        });
        curl_setopt($ch, CURLOPT_TIMEOUT, 300);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);

        $res = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        fclose($fp_out);

        if ($res === false || $http_code >= 400) {
            @unlink($safe_dest);
            clearProgress($task_id);
            return $res === false ? ('cURL error: ' . $err) : ('HTTP error: ' . $http_code);
        }
    } else {
        $ctx = stream_context_create([
            'http' => [
                'header' => "User-Agent: MegaUnzipperPro/2.0\\r\\n",
                'follow_location' => 1,
                'max_redirects' => 5,
                'timeout' => 300
            ],
            'ssl' => ['verify_peer' => true, 'verify_peer_name' => true]
        ], [
            'notification' => function($notification_code, $severity, $message, $message_code, $bytes_transferred, $bytes_max) use ($task_id) {
                if ($notification_code === STREAM_NOTIFY_PROGRESS && $bytes_max > 0) {
                    writeProgress((int)$bytes_transferred, (int)$bytes_max, 'downloading', $task_id, 'bytes');
                }
            }
        ]);

        $fp_in = @fopen($url, 'rb', false, $ctx);
        if (!$fp_in) {
            fclose($fp_out);
            @unlink($safe_dest);
            clearProgress($task_id);
            return 'Failed to open URL for reading.';
        }
        while (!feof($fp_in)) {
            fwrite($fp_out, fread($fp_in, 8192));
        }
        fclose($fp_in);
        fclose($fp_out);
    }

    clearProgress($task_id);
    return true;
}

// ==========================================
// UPDATED 2026 1-CLICK CMS & WEBMASTER APPS
// ==========================================
$installer_apps = [
    'wordpress' => ['name' => 'WordPress (Latest)', 'url' => 'https://wordpress.org/latest.zip', 'filename' => 'wordpress-latest.zip'],
    'prestashop' => ['name' => 'PrestaShop (8.2.9)', 'url' => 'https://github.com/PrestaShop/PrestaShop/releases/download/8.2.9/prestashop_8.2.9.zip', 'filename' => 'prestashop_8.2.9.zip'],
    'opencart' => ['name' => 'OpenCart (4.1.0.4)', 'url' => 'https://github.com/opencart/opencart/releases/download/4.1.0.4/opencart-4.1.0.4.zip', 'filename' => 'opencart-4.1.0.4.zip'],
    'joomla' => ['name' => 'Joomla (6.2.2)', 'url' => 'https://github.com/joomla/joomla-cms/releases/download/6.2.2/Joomla_6.2.2-Stable-Full_Package.zip', 'filename' => 'Joomla_6.2.2-Stable-Full_Package.zip'],
    'drupal' => ['name' => 'Drupal (Latest)', 'url' => 'https://www.drupal.org/download-latest/zip', 'filename' => 'drupal-latest.zip'],
    'nextcloud' => ['name' => 'Nextcloud Server (Latest)', 'url' => 'https://download.nextcloud.com/server/releases/latest.zip', 'filename' => 'nextcloud-latest.zip'],
    'mediawiki' => ['name' => 'MediaWiki (1.46.0)', 'url' => 'https://releases.wikimedia.org/mediawiki/1.46/mediawiki-1.46.0.zip', 'filename' => 'mediawiki-1.46.0.zip'],
    'moodle' => ['name' => 'Moodle (5.1 Latest)', 'url' => 'https://download.moodle.org/download.php/direct/stable501/moodle-latest-501.zip', 'filename' => 'moodle-latest-501.zip'],
    'phpmyadmin' => ['name' => 'phpMyAdmin (Latest)', 'url' => 'https://www.phpmyadmin.net/downloads/phpMyAdmin-latest-all-languages.zip', 'filename' => 'phpMyAdmin-latest.zip'],
    'adminer' => ['name' => 'Adminer (Latest)', 'url' => 'https://www.adminer.org/latest.php', 'filename' => 'adminer.php'],
    'roundcube' => ['name' => 'Roundcube Webmail (1.7.7)', 'url' => 'https://github.com/roundcube/roundcubemail/releases/download/1.7.7/roundcubemail-1.7.7-complete.tar.gz', 'filename' => 'roundcubemail-1.7.7.tar.gz'],
    'matomo' => ['name' => 'Matomo Analytics (Latest)', 'url' => 'https://builds.matomo.org/matomo.zip', 'filename' => 'matomo.zip'],
    'yourls' => ['name' => 'YOURLS (1.10.6)', 'url' => 'https://github.com/YOURLS/YOURLS/archive/refs/tags/1.10.6.zip', 'filename' => 'YOURLS-1.10.6.zip'],
    'laravel' => ['name' => 'Laravel Skeleton (13.11.0)', 'url' => 'https://github.com/laravel/laravel/archive/refs/tags/v13.11.0.zip', 'filename' => 'laravel-13.11.0.zip'],
    'codeigniter' => ['name' => 'CodeIgniter (4.7.7)', 'url' => 'https://github.com/codeigniter4/framework/archive/refs/tags/v4.7.7.zip', 'filename' => 'codeigniter-4.7.7.zip'],
    'bootstrap' => ['name' => 'Bootstrap CSS (5.3.9)', 'url' => 'https://github.com/twbs/bootstrap/releases/download/v5.3.9/bootstrap-5.3.9-dist.zip', 'filename' => 'bootstrap-5.3.9-dist.zip'],
    'phpmailer' => ['name' => 'PHPMailer (7.5.3)', 'url' => 'https://github.com/PHPMailer/PHPMailer/archive/refs/tags/v7.5.3.zip', 'filename' => 'phpmailer-7.5.3.zip']
];

// ==========================================
// MECHANISM 1: DEAD MAN'S SWITCH (TIME BOMB)
// ==========================================
$max_lifetime_seconds = ${maxLifetimeSeconds};
$time_left = 0;

if ($max_lifetime_seconds > 0 && file_exists(__FILE__)) {
    $file_creation_time = filemtime(__FILE__);
    $age = time() - $file_creation_time;
    if ($age > $max_lifetime_seconds) {
        logSecurityEvent('AUTO_SELF_DESTRUCT', 'Script expired, triggering deletion');
        selfDestructCleanup();
        @unlink(__FILE__);
        if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
        die(htmlspecialchars(__('time_bomb_msg'), ENT_QUOTES, 'UTF-8'));
    } else {
        $time_left = $max_lifetime_seconds - $age;
    }
}

// ==========================================
// SESSION PROTECTION (ANTI-HIJACKING)
// ==========================================
if (isset($_SESSION['mega_auth']) && $_SESSION['mega_auth'] === true) {
    $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
    if (!isset($_SESSION['user_agent']) || $_SESSION['user_agent'] !== $ua) {
        logSecurityEvent('SESSION_HIJACK', 'User-Agent mismatch, destroying session');
        session_destroy();
        http_response_code(403);
        die('Access Denied: Session validation failed.');
    }
}

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

if (isset($_GET['logout'])) {
    logSecurityEvent('LOGOUT', 'User logout initiated');
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    redirectSelf();
}

// ==========================================
// IP-BASED BRUTE-FORCE PROTECTION CORE
// ==========================================
${enableBruteForceProtection ? `function getRateLimitFile() {
    return ensureSecureSessionDir() . '/.ratelimit.json';
}

function getClientIpHash() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return hash('sha256', $ip);
}

function loadRateLimits() {
    $file = getRateLimitFile();
    if (!file_exists($file)) return [];
    $data = json_decode((string)@file_get_contents($file), true);
    return is_array($data) ? $data : [];
}

function saveRateLimits($data) {
    $now = time();
    foreach ($data as $k => $v) {
        if (isset($v['expires']) && $v['expires'] < $now && (!isset($v['lockout']) || $v['lockout'] < $now)) {
            unset($data[$k]);
        }
    }
    @file_put_contents(getRateLimitFile(), json_encode($data), LOCK_EX);
}

$ip_hash = getClientIpHash();
$rate_limits = loadRateLimits();
if (isset($rate_limits[$ip_hash]['lockout']) && time() < $rate_limits[$ip_hash]['lockout']) {
    http_response_code(429);
    die(htmlspecialchars(__('brute_force_lock'), ENT_QUOTES, 'UTF-8'));
}
` : ''}
if (isset($_POST['auth_login'])) {
    if (!isset($_POST['csrf_token']) || !hash_equals($_SESSION['csrf_token'], (string)$_POST['csrf_token'])) {
        http_response_code(403);
        die(htmlspecialchars(__('csrf_failed'), ENT_QUOTES, 'UTF-8'));
    }

    $user = isset($_POST['auth_user']) ? trim((string)$_POST['auth_user']) : '';
    $pass = isset($_POST['auth_pass']) ? (string)$_POST['auth_pass'] : '';

    if (hash_equals(AUTH_USER, $user) && password_verify($pass, AUTH_PASS_HASH)) {
        session_regenerate_id(true);
        $_SESSION['mega_auth'] = true;
        $_SESSION['user_agent'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        ${enableBruteForceProtection ? `unset($rate_limits[$ip_hash]);
        saveRateLimits($rate_limits);` : ''}
        logSecurityEvent('LOGIN_SUCCESS', 'Admin logged in');
        session_write_close();
        redirectSelf();
    } else {
        usleep(500000);
        ${enableBruteForceProtection ? `$entry = $rate_limits[$ip_hash] ?? ['attempts' => 0, 'expires' => time() + 900];
        $entry['attempts']++;
        $entry['expires'] = time() + 900;
        if ($entry['attempts'] >= ${maxFailedAttempts}) {
            $entry['lockout'] = time() + 900;
            $rate_limits[$ip_hash] = $entry;
            saveRateLimits($rate_limits);
            logSecurityEvent('LOGIN_LOCKOUT', "Brute-force IP lockout triggered for User: $user");
            http_response_code(429);
            die(htmlspecialchars(__('brute_force_lock'), ENT_QUOTES, 'UTF-8'));
        }
        $rate_limits[$ip_hash] = $entry;
        saveRateLimits($rate_limits);` : ''}
        logSecurityEvent('LOGIN_FAIL', "Failed login attempt for User: $user");
        $auth_error = __('invalid_creds');
    }
}

function securePath($relative_path, $allow_non_existent = false) {
    $base_dir = rtrim(realpath(__DIR__), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
    $relative_path = (string)$relative_path;

    if (strpos($relative_path, "\\0") !== false) {
        die(htmlspecialchars(__('path_invalid'), ENT_QUOTES, 'UTF-8'));
    }

    if ($relative_path === '' || $relative_path === '.') {
        return rtrim($base_dir, DIRECTORY_SEPARATOR);
    }

    $relative_path = str_replace('\\\\', '/', $relative_path);
    $base_dir_normalized = str_replace('\\\\', '/', $base_dir);

    if (strpos($relative_path, $base_dir_normalized) === 0) {
        $relative_path = substr($relative_path, strlen($base_dir_normalized));
    }

    if (preg_match('#(^|/)\\.\\.(/|$)#', $relative_path) || preg_match('#^[a-zA-Z]:#', $relative_path)) {
        die(htmlspecialchars(__('path_traversal'), ENT_QUOTES, 'UTF-8'));
    }

    $clean_path = ltrim($relative_path, '/');
    $combined = $base_dir . str_replace('/', DIRECTORY_SEPARATOR, $clean_path);
    $real_target = realpath($combined);

    if ($real_target === false) {
        if ($allow_non_existent) {
            $test_path = $combined;
            while (!file_exists($test_path) && $test_path !== dirname($test_path)) {
                $test_path = dirname($test_path);
            }
            $real_exist = realpath($test_path);
            if ($real_exist !== false) {
                $real_exist_dir = rtrim($real_exist, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
                if (strpos($real_exist_dir, $base_dir) === 0) {
                    return $combined;
                }
            }
        }
        die(htmlspecialchars(__('path_invalid'), ENT_QUOTES, 'UTF-8'));
    }

    $real_target_dir = is_dir($real_target) ? rtrim($real_target, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR : $real_target;
    if (strpos($real_target_dir, $base_dir) !== 0) {
        die(htmlspecialchars(__('path_traversal'), ENT_QUOTES, 'UTF-8'));
    }

    return $real_target;
}

// ==========================================
// AUTHENTICATED AJAX ENDPOINTS ONLY
// ==========================================
if (isset($_GET['get_progress'])) {
    header('Content-Type: application/json; charset=UTF-8');
    $is_auth = (isset($_SESSION['mega_auth']) && $_SESSION['mega_auth'] === true);
    session_write_close();
    if (!$is_auth) {
        http_response_code(403);
        echo json_encode(['error' => 'Unauthorized']);
        exit;
    }
    $task_id = isset($_GET['task_id']) ? preg_replace('/[^a-zA-Z0-9_\\-]/', '', $_GET['task_id']) : 'default';
    $progress_file = __DIR__ . '/.sessions/.progress_' . $task_id . '.json';
    if (file_exists($progress_file)) {
        echo file_get_contents($progress_file);
    } else {
        echo json_encode(['current' => 0, 'total' => 0, 'percent' => 0, 'status' => 'idle', 'unit' => 'files']);
    }
    exit;
}

if (isset($_GET['get_chmod'])) {
    header('Content-Type: application/json; charset=UTF-8');
    $is_auth = (isset($_SESSION['mega_auth']) && $_SESSION['mega_auth'] === true);
    session_write_close();
    if (!$is_auth) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
        exit;
    }
    $path = isset($_GET['path']) ? trim((string)$_GET['path']) : '.';
    $safe = securePath($path);
    clearstatcache(true, $safe);
    $perms = @fileperms($safe);
    if ($perms === false) {
        echo json_encode(['ok' => false]);
        exit;
    }
    $dir_octal = substr(sprintf('%o', $perms), -3);
    $dir_sym = formatSymbolicPerms($perms);
    $sample_file_name = null;
    $sample_file_octal = null;
    if (is_dir($safe)) {
        $items = @scandir($safe);
        if (is_array($items)) {
            foreach ($items as $it) {
                if ($it === '.' || $it === '..' || $it === '.sessions') continue;
                $full = $safe . DIRECTORY_SEPARATOR . $it;
                if (is_file($full) && !is_link($full)) {
                    $fp = @fileperms($full);
                    if ($fp !== false) {
                        $sample_file_name = $it;
                        $sample_file_octal = substr(sprintf('%o', $fp), -3);
                        break;
                    }
                }
            }
        }
    }
    echo json_encode([
        'ok' => true,
        'path' => $path,
        'dir_octal' => $dir_octal,
        'dir_symbolic' => $dir_sym,
        'sample_file' => $sample_file_name,
        'file_octal' => $sample_file_octal
    ]);
    exit;
}

if (isset($_GET['check_url'])) {
    header('Content-Type: application/json; charset=UTF-8');
    $is_auth = (isset($_SESSION['mega_auth']) && $_SESSION['mega_auth'] === true);
    session_write_close();
    if (!$is_auth) {
        http_response_code(403);
        echo json_encode(['exists' => false, 'error' => 'Unauthorized']);
        exit;
    }
    $check_url = isset($_GET['url']) ? trim((string)$_GET['url']) : '';
    if (!isSafeExternalUrl($check_url)) {
        echo json_encode(['exists' => false]);
        exit;
    }

    if (extension_loaded('curl')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $check_url);
        curl_setopt($ch, CURLOPT_NOBODY, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_MAXREDIRS, 5);
        curl_setopt($ch, CURLOPT_PROTOCOLS, CURLPROTO_HTTP | CURLPROTO_HTTPS);
        curl_setopt($ch, CURLOPT_REDIR_PROTOCOLS, CURLPROTO_HTTP | CURLPROTO_HTTPS);
        curl_setopt($ch, CURLOPT_TIMEOUT, 6);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 2);
        curl_setopt($ch, CURLOPT_USERAGENT, 'MegaUnzipperPro/2.0');
        curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        echo json_encode(['exists' => ($code >= 200 && $code < 400)]);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'HEAD',
                'header' => "User-Agent: MegaUnzipperPro/2.0\\r\\n",
                'follow_location' => 1,
                'max_redirects' => 5,
                'timeout' => 6
            ],
            'ssl' => ['verify_peer' => true, 'verify_peer_name' => true]
        ]);
        $fp = @fopen($check_url, 'r', false, $ctx);
        if ($fp) {
            $meta = stream_get_meta_data($fp);
            fclose($fp);
            $headers = $meta['wrapper_data'] ?? [];
            $status_line = $headers[0] ?? '';
            $exists = false;
            if (preg_match('/HTTP\\/[0-9\\.]+\\s+([0-9]+)/i', $status_line, $matches)) {
                $code = (int)$matches[1];
                $exists = ($code >= 200 && $code < 400);
            }
            echo json_encode(['exists' => $exists]);
        } else {
            echo json_encode(['exists' => false]);
        }
    }
    exit;
}

$timestart = microtime(TRUE);
$GLOBALS['status'] = [];

function validateArchiveEntryPath($entry_name, $dest_clean, $base_jail, $force_unsafe) {
    $entry_name = (string)$entry_name;
    if ($entry_name === '' || strpos($entry_name, "\\0") !== false) {
        return ['ok' => false, 'error' => __('zip_err_traversal')];
    }

    $norm = str_replace('\\\\', '/', $entry_name);
    if (strpos($norm, '/') === 0 || preg_match('#^[a-zA-Z]:#', $norm) || preg_match('#(^|/)\\.\\.(/|$)#', $norm)) {
        return ['ok' => false, 'error' => __('zip_err_traversal')];
    }

    $target = $dest_clean . str_replace('/', DIRECTORY_SEPARATOR, ltrim($norm, '/'));
    if (strpos($target, $base_jail) !== 0) {
        return ['ok' => false, 'error' => __('zip_err_traversal')];
    }

    if (SAFE_EXTRACTION_ENABLED && !$force_unsafe && substr($norm, -1) !== '/') {
        $baseLower = strtolower(basename($norm));
        $ext = strtolower(pathinfo($norm, PATHINFO_EXTENSION));
        $blocked_files = ['.htaccess', '.htpasswd', '.env', '.user.ini'];
        $blocked_exts = ['php', 'php5', 'php7', 'php8', 'phtml', 'phar', 'shtml'];
        if (in_array($baseLower, $blocked_files, true) || in_array($ext, $blocked_exts, true)) {
            return [
                'ok' => false,
                'safe_blocked' => true,
                'blocked_file' => $norm,
                'error' => __('safe_extract_err') . ' (' . $norm . ')'
            ];
        }
    }

    return ['ok' => true, 'target' => $target, 'norm' => $norm];
}

$unzipper = new Unzipper();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !isset($_POST['auth_login'])) {
    if (!isset($_SESSION['mega_auth']) || $_SESSION['mega_auth'] !== true) {
        http_response_code(403);
        respondOperation('error', __('access_denied_post'), [], $timestart);
    }
    if (!isset($_POST['csrf_token']) || !hash_equals($_SESSION['csrf_token'], (string)$_POST['csrf_token'])) {
        http_response_code(403);
        respondOperation('error', __('csrf_failed'), [], $timestart);
    }

    // Manual Self-Destruct (always non-AJAX full page)
    if (isset($_POST['self_destruct'])) {
        logSecurityEvent('SELF_DESTRUCT_MANUAL', 'Triggered script deletion manually');
        selfDestructCleanup();
        if (@unlink(__FILE__)) {
            $_SESSION = [];
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
            }
            session_destroy();
            die('<!DOCTYPE html><html lang="' . htmlspecialchars($lang, ENT_QUOTES, 'UTF-8') . '"><head><meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><title>' . htmlspecialchars(__('destruct_title'), ENT_QUOTES, 'UTF-8') . '</title></head><body style="background:#06040A;color:#30D158;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;text-align:center;"><div><h1 style="font-size:44px;margin:0 0 12px 0;">' . htmlspecialchars(__('destruct_success_title'), ENT_QUOTES, 'UTF-8') . '</h1><p style="font-size:18px;color:#F1EFF7;margin:0;">' . htmlspecialchars(__('destruct_success_desc'), ENT_QUOTES, 'UTF-8') . '</p></div></body></html>');
        } else {
            respondOperation('error', __('destruct_failed'), [], $timestart);
        }
    }

    // Release session lock so progress polling (?get_progress=1) works in real time!
    if (isAjaxRequest()) {
        session_write_close();
    }

    // Unzipping
    if (isset($_POST['dounzip'])) {
        $archive = isset($_POST['zipfile']) ? trim((string)$_POST['zipfile']) : '';
        $destination = isset($_POST['extpath']) ? trim((string)$_POST['extpath']) : '';
        $dir_chmod = validateChmodValue($_POST['dir_chmod'] ?? '755', '755');
        $file_chmod = validateChmodValue($_POST['file_chmod'] ?? '644', '644');
        $force_unsafe = !empty($_POST['force_unsafe_extract']);
        $overwrite_mode = in_array($_POST['unzip_overwrite'] ?? 'skip', ['skip', 'overwrite', 'older'], true) ? $_POST['unzip_overwrite'] : 'skip';
        $task_id = isset($_POST['task_id']) ? preg_replace('/[^a-zA-Z0-9_\\-]/', '', $_POST['task_id']) : 'default';

        if ($archive === '') {
            respondOperation('error', __('no_archive'), [], $timestart);
        }

        $safe_archive = securePath($archive);
        $safe_destination = ($destination === '') ? realpath(__DIR__) : securePath($destination, true);
        $dest_label = ($destination === '') ? __('root_dir_label') : '/' . ltrim($destination, '/');

        logSecurityEvent('UNZIP_INIT', "Archive: $archive, To: $dest_label");
        $res = $unzipper->extract($safe_archive, $safe_destination, $overwrite_mode, $task_id, $force_unsafe);

        if (is_array($res) && !empty($res['ok'])) {
            $unzipper->fixPermissions($safe_destination, $dir_chmod, $file_chmod);
            logSecurityEvent('UNZIP_SUCCESS', "Archive $archive unzipped (" . $res['extracted'] . " files)");
            respondOperation('success', __('unzip_success'), [
                ['label' => __('detail_archive'), 'value' => $archive],
                ['label' => __('detail_dest'), 'value' => $dest_label],
                ['label' => __('detail_extracted'), 'value' => $res['extracted'] . ' / ' . $res['total'] . ($res['skipped'] > 0 ? ' (' . __('detail_skipped') . ': ' . $res['skipped'] . ')' : '')],
                ['label' => __('detail_chmod'), 'value' => __('folders') . ' ' . $dir_chmod . ', ' . __('files') . ' ' . $file_chmod]
            ], $timestart);
        } else {
            $err_msg = is_array($res) ? ($res['error'] ?? 'Unknown error') : (string)$res;
            $err_details = [
                ['label' => __('detail_archive'), 'value' => $archive],
                ['label' => __('detail_dest'), 'value' => $dest_label]
            ];
            if (is_array($res) && !empty($res['safe_blocked'])) {
                $err_details[] = ['label' => __('detail_blocked_file'), 'value' => $res['blocked_file']];
                $err_details[] = ['label' => __('detail_solution'), 'value' => __('force_unsafe')];
            }
            logSecurityEvent('UNZIP_ERROR', "Error unzipping $archive: $err_msg");
            respondOperation('error', __('unzip_error') . $err_msg, $err_details, $timestart);
        }
    }

    // Zipping
    if (isset($_POST['dozip'])) {
        $zippath = !empty($_POST['zippath']) ? (string)$_POST['zippath'] : '.';
        $safe_zippath = securePath($zippath);
        $task_id = isset($_POST['task_id']) ? preg_replace('/[^a-zA-Z0-9_\\-]/', '', $_POST['task_id']) : 'default';

        $baseZipName = 'zipper-' . date('Y-m-d--H-i-s');
        if (!empty($_POST['zipsuffix'])) {
            $suffix = preg_replace('/[^a-zA-Z0-9_\\-]/', '', (string)$_POST['zipsuffix']);
            if ($suffix !== '') $baseZipName .= '--' . $suffix;
        }
        $zipfile = $baseZipName . '.zip';
        $safe_out_zip = securePath($zipfile, true);

        logSecurityEvent('ZIP_INIT', "Folder to pack: $zippath into $zipfile");
        if (Zipper::zipDir($safe_zippath, $safe_out_zip, $task_id)) {
            $size = file_exists($safe_out_zip) ? formatBytes(filesize($safe_out_zip)) : '—';
            logSecurityEvent('ZIP_SUCCESS', "Created zip archive $zipfile ($size)");
            respondOperation('success', __('zip_success') . $zipfile, [
                ['label' => __('detail_packed_folder'), 'value' => $zippath === '.' ? __('root_dir_label') : '/' . ltrim($zippath, '/')],
                ['label' => __('detail_created_archive'), 'value' => $zipfile],
                ['label' => __('detail_files_count'), 'value' => (string)Zipper::$added_files],
                ['label' => __('detail_archive_size'), 'value' => $size]
            ], $timestart);
        } else {
            logSecurityEvent('ZIP_ERROR', "Failed creating zip for path: $zippath");
            respondOperation('error', __('zip_error'), [], $timestart);
        }
    }

    // Deletion
    if (isset($_POST['dodelete'])) {
        $targetsToDelete = isset($_POST['delpaths']) && is_array($_POST['delpaths']) ? $_POST['delpaths'] : [];
        if (empty($targetsToDelete)) {
            respondOperation('error', __('no_delete_target'), [], $timestart);
        }

        $error_count = 0;
        $deleted_items = [];
        $failed_items = [];

        foreach ($targetsToDelete as $targetToDelete) {
            $targetToDelete = trim((string)$targetToDelete);
            if ($targetToDelete === '') continue;

            $safe_delete_target = securePath($targetToDelete);
            if (basename($safe_delete_target) === basename(__FILE__) || basename($safe_delete_target) === '.sessions') {
                $failed_items[] = "$targetToDelete (" . __('delete_self_denied') . ")";
                $error_count++;
                continue;
            }

            logSecurityEvent('DELETE_INIT', "Target path: $targetToDelete");
            if (is_dir($safe_delete_target)) {
                if ($unzipper->deleteDir($safe_delete_target)) {
                    $deleted_items[] = $targetToDelete . '/';
                } else {
                    $failed_items[] = $targetToDelete;
                    $error_count++;
                }
            } elseif (is_file($safe_delete_target)) {
                if (@unlink($safe_delete_target)) {
                    $deleted_items[] = $targetToDelete;
                } else {
                    $failed_items[] = $targetToDelete;
                    $error_count++;
                }
            }
        }

        $details = [];
        if (!empty($deleted_items)) $details[] = ['label' => __('detail_deleted'), 'value' => implode(', ', $deleted_items)];
        if (!empty($failed_items)) $details[] = ['label' => __('detail_errors'), 'value' => implode(', ', $failed_items)];

        if ($error_count === 0) {
            respondOperation('success', __('delete_success_detail'), $details, $timestart);
        } else {
            respondOperation('error', __('delete_error_detail'), $details, $timestart);
        }
    }

    // CHMOD Fixer
    if (isset($_POST['dochmod'])) {
        $chmodPath = isset($_POST['chmodpath']) ? trim((string)$_POST['chmodpath']) : '';
        $dir_chmod = validateChmodValue($_POST['fix_dir_chmod'] ?? '755', '755');
        $file_chmod = validateChmodValue($_POST['fix_file_chmod'] ?? '644', '644');

        if ($chmodPath !== '') {
            $safe_chmod_path = securePath($chmodPath);
            logSecurityEvent('CHMOD_INIT', "Path: $chmodPath, Dir: $dir_chmod, File: $file_chmod");
            $counts = $unzipper->fixPermissions($safe_chmod_path, $dir_chmod, $file_chmod);
            logSecurityEvent('CHMOD_SUCCESS', "Updated permissions on $chmodPath");
            respondOperation('success', __('chmod_success'), [
                ['label' => __('detail_target_dir'), 'value' => $chmodPath === '.' ? __('root_dir_label') : '/' . ltrim($chmodPath, '/')],
                ['label' => __('detail_new_chmod'), 'value' => __('folders') . ' ' . $dir_chmod . ', ' . __('files') . ' ' . $file_chmod],
                ['label' => __('detail_updated'), 'value' => $counts['dirs'] . ' / ' . $counts['files']]
            ], $timestart);
        } else {
            respondOperation('error', __('chmod_error'), [], $timestart);
        }
    }

    // Remote Downloader
    if (isset($_POST['dodownload'])) {
        $url = isset($_POST['download_url']) ? trim((string)$_POST['download_url']) : '';
        $dest_file = isset($_POST['download_path']) ? trim((string)$_POST['download_path']) : '';
        $task_id = isset($_POST['task_id']) ? preg_replace('/[^a-zA-Z0-9_\\-]/', '', $_POST['task_id']) : 'default';

        if ($url === '') {
            respondOperation('error', __('enter_url_alert'), [], $timestart);
        }

        if ($dest_file === '') {
            $url_path = parse_url($url, PHP_URL_PATH);
            $dest_file = $url_path ? basename($url_path) : 'downloaded_file.zip';
            $dest_file = preg_replace('/[^a-zA-Z0-9_\\-\\.]/', '', $dest_file);
            if ($dest_file === '') $dest_file = 'downloaded_file.zip';
        } else {
            $path_info = pathinfo($dest_file);
            if (empty($path_info['extension'])) {
                $url_path = parse_url($url, PHP_URL_PATH);
                $url_ext = $url_path ? pathinfo($url_path, PATHINFO_EXTENSION) : '';
                if ($url_ext !== '') {
                    if (substr(strtolower((string)$url_path), -7) === '.tar.gz') $dest_file .= '.tar.gz';
                    elseif (substr(strtolower((string)$url_path), -4) === '.tgz') $dest_file .= '.tgz';
                    else $dest_file .= '.' . $url_ext;
                }
            }
        }

        $safe_dest_file = securePath($dest_file, true);
        logSecurityEvent('DOWNLOAD_INIT', "Downloading $url to $dest_file");
        $res = downloadFile($url, $safe_dest_file, $task_id);

        if ($res === true) {
            $size = file_exists($safe_dest_file) ? formatBytes(filesize($safe_dest_file)) : '—';
            logSecurityEvent('DOWNLOAD_SUCCESS', "Downloaded $url to $dest_file ($size)");
            respondOperation('success', __('download_success'), [
                ['label' => __('detail_saved_file'), 'value' => $dest_file],
                ['label' => __('detail_size'), 'value' => $size],
                ['label' => __('detail_source'), 'value' => $url]
            ], $timestart);
        } else {
            logSecurityEvent('DOWNLOAD_ERR', "Failed downloading $url: $res");
            respondOperation('error', __('download_error') . $res, [['label' => __('detail_source'), 'value' => $url]], $timestart);
        }
    }

    // CMS Installer
    if (isset($_POST['doinstall'])) {
        $app_key = isset($_POST['app_key']) ? (string)$_POST['app_key'] : '';
        $dest_folder = isset($_POST['install_path']) ? trim((string)$_POST['install_path']) : '';
        $overwrite_mode = in_array($_POST['install_overwrite'] ?? 'skip', ['skip', 'overwrite', 'older'], true) ? $_POST['install_overwrite'] : 'skip';
        $task_id = isset($_POST['task_id']) ? preg_replace('/[^a-zA-Z0-9_\\-]/', '', $_POST['task_id']) : 'default';

        if (!isset($installer_apps[$app_key])) {
            respondOperation('error', __('select_app_alert'), [], $timestart);
        }

        $app = $installer_apps[$app_key];
        $local_filename = '.sessions/' . $app['filename'];
        $safe_local_path = securePath($local_filename, true);
        $dest_label = ($dest_folder === '') ? __('root_dir_label') : '/' . ltrim($dest_folder, '/');

        logSecurityEvent('INSTALL_DOWNLOAD_INIT', 'Downloading ' . $app['name']);
        $download_res = downloadFile($app['url'], $safe_local_path, $task_id);
        if ($download_res !== true) {
            logSecurityEvent('INSTALL_DOWNLOAD_ERR', $download_res);
            respondOperation('error', __('download_error') . $download_res, [['label' => __('detail_app'), 'value' => $app['name']]], $timestart);
        }

        if ($app_key === 'adminer') {
            $dest_file = ($dest_folder === '') ? 'adminer.php' : $dest_folder . '/adminer.php';
            $safe_dest_file = securePath($dest_file, true);
            $dir_name = dirname($safe_dest_file);
            if (!is_dir($dir_name)) @mkdir($dir_name, 0755, true);
            @copy($safe_local_path, $safe_dest_file);
            @unlink($safe_local_path);
            @chmod($safe_dest_file, 0644);
            logSecurityEvent('INSTALL_SUCCESS', "Adminer installed to $dest_file");
            respondOperation('success', __('install_success'), [
                ['label' => __('detail_app'), 'value' => $app['name']],
                ['label' => __('detail_saved_as'), 'value' => $dest_file]
            ], $timestart);
        }

        $safe_destination = ($dest_folder === '') ? realpath(__DIR__) : securePath($dest_folder, true);
        logSecurityEvent('INSTALL_EXTRACT_INIT', 'Extracting ' . $app['name'] . ' to ' . $dest_label);
        $extract_res = $unzipper->extract($safe_local_path, $safe_destination, $overwrite_mode, $task_id, true);
        @unlink($safe_local_path);

        if (is_array($extract_res) && !empty($extract_res['ok'])) {
            $unzipper->fixPermissions($safe_destination, '755', '644');
            logSecurityEvent('INSTALL_SUCCESS', 'Installed ' . $app['name']);
            respondOperation('success', __('install_success'), [
                ['label' => __('detail_app'), 'value' => $app['name']],
                ['label' => __('detail_dest'), 'value' => $dest_label],
                ['label' => __('detail_extracted'), 'value' => $extract_res['extracted'] . ' / ' . $extract_res['total']],
                ['label' => __('detail_chmod'), 'value' => __('folders') . ' 755, ' . __('files') . ' 644']
            ], $timestart);
        } else {
            $err_msg = is_array($extract_res) ? ($extract_res['error'] ?? 'Unknown error') : (string)$extract_res;
            logSecurityEvent('INSTALL_EXTRACT_ERR', $err_msg);
            respondOperation('error', __('install_error') . $err_msg, [
                ['label' => __('detail_app'), 'value' => $app['name']],
                ['label' => __('detail_dest'), 'value' => $dest_label]
            ], $timestart);
        }
    }
}

$flash_data = null;
if (!empty($_SESSION['flash_status']) && is_array($_SESSION['flash_status'])) {
    $flash_data = $_SESSION['flash_status'];
    unset($_SESSION['flash_status']);
}

class Unzipper {
    public $localdir = '.';
    public $zipfiles = [];
    public $directories = [];

    public function __construct() {
        $this->zipfiles = self::getZipFiles($this->localdir);
        $this->directories = self::getDirectories($this->localdir);
    }

    public static function getZipFiles($dir) {
        if (!is_dir($dir)) return [];
        $files = [];
        $dh = opendir($dir);
        if ($dh) {
            while (($file = readdir($dh)) !== false) {
                if (preg_match('/\\.zip$|\\.rar$|\\.gz$|\\.tar$|\\.tgz$|\\.7z$/i', $file) && $file !== '.' && $file !== '..') {
                    $files[] = $file;
                }
            }
            closedir($dh);
        }
        sort($files);
        return $files;
    }

    public static function getDirectories($dir) {
        if (!is_dir($dir)) return [];
        $dirs = [];
        $dh = opendir($dir);
        if ($dh) {
            while (($file = readdir($dh)) !== false) {
                if (is_dir($dir . '/' . $file) && $file !== '.' && $file !== '..' && $file !== '.sessions') {
                    $dirs[] = $file;
                }
            }
            closedir($dh);
        }
        sort($dirs);
        return $dirs;
    }

    public function deleteDir($dirPath) {
        return deleteDirectory($dirPath);
    }

    public function fixPermissions($dir, $dir_chmod, $file_chmod) {
        $dir_chmod = validateChmodValue($dir_chmod, '755');
        $file_chmod = validateChmodValue($file_chmod, '644');
        $d_mode = octdec('0' . $dir_chmod);
        $f_mode = octdec('0' . $file_chmod);
        $dirs_count = 0;
        $files_count = 0;
        if (!is_dir($dir)) return ['dirs' => 0, 'files' => 0];

        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );
        foreach ($iterator as $item) {
            if ($item->isLink()) continue;
            if ($item->isDir()) {
                @chmod($item->getPathname(), $d_mode);
                $dirs_count++;
            } else {
                @chmod($item->getPathname(), $f_mode);
                $files_count++;
            }
        }
        @chmod($dir, $d_mode);
        $dirs_count++;
        return ['dirs' => $dirs_count, 'files' => $files_count];
    }

    public function extract($archive, $destination, $overwrite_mode = 'skip', $task_id = 'default', $force_unsafe = false) {
        $ext = strtolower(pathinfo($archive, PATHINFO_EXTENSION));
        if (substr(strtolower($archive), -7) === '.tar.gz' || substr(strtolower($archive), -4) === '.tgz') {
            $ext = 'tar.gz';
        }

        switch ($ext) {
            case 'zip':
                return $this->extractZipArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe);
            case 'rar':
                return $this->extractRarArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe);
            case 'tar':
            case 'tar.gz':
                return $this->extractTarArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe);
            case '7z':
                return $this->extract7zArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe);
            default:
                return ['ok' => false, 'error' => __('only_zip_supported')];
        }
    }

    private function extractZipArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe) {
        if (!class_exists('ZipArchive')) return ['ok' => false, 'error' => 'ZipArchive extension is not loaded in PHP.'];
        $zip = new ZipArchive();
        if ($zip->open($archive) !== TRUE) return ['ok' => false, 'error' => __('zip_err_open')];

        $base_jail = rtrim(realpath(__DIR__), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $dest_clean = rtrim($destination, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $total = $zip->numFiles;

        for ($i = 0; $i < $total; $i++) {
            $filename = $zip->getNameIndex($i);
            $check = validateArchiveEntryPath($filename, $dest_clean, $base_jail, $force_unsafe);
            if (!$check['ok']) {
                $zip->close();
                return $check;
            }
        }

        $extracted = 0;
        $skipped = 0;
        writeProgress(0, $total, 'extracting', $task_id, 'files');

        for ($i = 0; $i < $total; $i++) {
            $filename = $zip->getNameIndex($i);
            $stat = $zip->statIndex($i);
            if (isset($stat['external_attributes']) && ((($stat['external_attributes'] >> 16) & 0xF000) === 0xA000)) {
                $skipped++;
                continue;
            }

            $check = validateArchiveEntryPath($filename, $dest_clean, $base_jail, $force_unsafe);
            $target = $check['target'];

            if (substr($check['norm'], -1) === '/') {
                if (!is_dir($target)) @mkdir($target, 0755, true);
            } else {
                if (is_file($target)) {
                    if ($overwrite_mode === 'skip') {
                        $skipped++;
                        if ($i % 10 === 0 || $i === $total - 1) writeProgress($i + 1, $total, 'extracting', $task_id, 'files');
                        continue;
                    } elseif ($overwrite_mode === 'older' && isset($stat['mtime']) && $stat['mtime'] <= filemtime($target)) {
                        $skipped++;
                        if ($i % 10 === 0 || $i === $total - 1) writeProgress($i + 1, $total, 'extracting', $task_id, 'files');
                        continue;
                    }
                }
                $dir_name = dirname($target);
                if (!is_dir($dir_name)) @mkdir($dir_name, 0755, true);

                $fp_out = @fopen($target, 'wb');
                $fp_in = $zip->getStream($filename);
                if ($fp_out && $fp_in) {
                    while (!feof($fp_in)) fwrite($fp_out, fread($fp_in, 8192));
                    fclose($fp_out);
                    fclose($fp_in);
                    $extracted++;
                }
            }
            if ($i % 10 === 0 || $i === $total - 1) {
                writeProgress($i + 1, $total, 'extracting', $task_id, 'files');
            }
        }

        $zip->close();
        clearProgress($task_id);
        return ['ok' => true, 'extracted' => $extracted, 'skipped' => $skipped, 'total' => $total];
    }

    private function extractRarArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe) {
        if (!class_exists('RarArchive')) return ['ok' => false, 'error' => 'RarArchive extension is not loaded in PHP.'];
        $rar = RarArchive::open($archive);
        if ($rar === false) return ['ok' => false, 'error' => __('zip_err_open')];
        $entries = $rar->getEntries();
        if ($entries === false) {
            $rar->close();
            return ['ok' => false, 'error' => 'Failed to read RAR entries.'];
        }

        $base_jail = rtrim(realpath(__DIR__), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $dest_clean = rtrim($destination, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $total = count($entries);

        foreach ($entries as $entry) {
            $check = validateArchiveEntryPath($entry->getName(), $dest_clean, $base_jail, $force_unsafe);
            if (!$check['ok']) {
                $rar->close();
                return $check;
            }
        }

        $i = 0; $extracted = 0; $skipped = 0;
        writeProgress(0, $total, 'extracting', $task_id, 'files');
        foreach ($entries as $entry) {
            $check = validateArchiveEntryPath($entry->getName(), $dest_clean, $base_jail, $force_unsafe);
            $target_file = $check['target'];

            if ($entry->isDirectory()) {
                if (!is_dir($target_file)) @mkdir($target_file, 0755, true);
            } else {
                if (is_file($target_file)) {
                    if ($overwrite_mode === 'skip') {
                        $skipped++; $i++;
                        if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                        continue;
                    } elseif ($overwrite_mode === 'older') {
                        $mtime = strtotime($entry->getFileTime());
                        if ($mtime !== false && $mtime <= filemtime($target_file)) {
                            $skipped++; $i++;
                            if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                            continue;
                        }
                    }
                }
                $dir_name = dirname($target_file);
                if (!is_dir($dir_name)) @mkdir($dir_name, 0755, true);
                $entry->extract(dirname($target_file), basename($target_file));
                $extracted++;
            }
            $i++;
            if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
        }
        $rar->close();
        clearProgress($task_id);
        return ['ok' => true, 'extracted' => $extracted, 'skipped' => $skipped, 'total' => $total];
    }

    private function extractTarArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe) {
        if (!class_exists('PharData')) return ['ok' => false, 'error' => 'PharData (Phar extension) is not enabled in PHP.'];
        try {
            $phar = new PharData($archive);
            $base_jail = rtrim(realpath(__DIR__), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
            $dest_clean = rtrim($destination, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;

            $files_to_extract = [];
            foreach (new RecursiveIteratorIterator($phar) as $file) {
                $filename = $file->getPathname();
                $relative_path = str_replace('phar://' . str_replace('\\\\', '/', $archive) . '/', '', str_replace('\\\\', '/', $filename));
                $check = validateArchiveEntryPath($relative_path, $dest_clean, $base_jail, $force_unsafe);
                if (!$check['ok']) return $check;

                $files_to_extract[] = [
                    'relative' => $relative_path,
                    'target' => $check['target'],
                    'mtime' => $file->getMTime()
                ];
            }

            $total = count($files_to_extract);
            $i = 0; $extracted = 0; $skipped = 0;
            writeProgress(0, $total, 'extracting', $task_id, 'files');
            foreach ($files_to_extract as $f) {
                $target_file = $f['target'];
                if (is_file($target_file)) {
                    if ($overwrite_mode === 'skip') {
                        $skipped++; $i++;
                        if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                        continue;
                    } elseif ($overwrite_mode === 'older' && $f['mtime'] <= filemtime($target_file)) {
                        $skipped++; $i++;
                        if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                        continue;
                    }
                }
                $dir_name = dirname($target_file);
                if (!is_dir($dir_name)) @mkdir($dir_name, 0755, true);
                @copy('phar://' . $archive . '/' . $f['relative'], $target_file);
                $extracted++; $i++;
                if ($i % 10 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
            }
            clearProgress($task_id);
            return ['ok' => true, 'extracted' => $extracted, 'skipped' => $skipped, 'total' => $total];
        } catch (Exception $e) {
            return ['ok' => false, 'error' => $e->getMessage()];
        }
    }

    private function extract7zArchive($archive, $destination, $overwrite_mode, $task_id, $force_unsafe) {
        $disabled = array_map('trim', explode(',', (string)ini_get('disable_functions')));
        if (in_array('shell_exec', $disabled, true) || in_array('exec', $disabled, true)) {
            return ['ok' => false, 'error' => '7z extraction requires shell_exec, which is disabled on this server.'];
        }

        $check_7z = (string)shell_exec('7z --help 2>&1');
        if (strpos($check_7z, '7-Zip') === false) {
            $check_7z = (string)shell_exec('7za --help 2>&1');
            if (strpos($check_7z, '7-Zip') === false) {
                return ['ok' => false, 'error' => '7-Zip utility (7z or 7za) was not found on this server.'];
            }
            $cmd_name = '7za';
        } else {
            $cmd_name = '7z';
        }

        $base_jail = rtrim(realpath(__DIR__), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $dest_clean = rtrim($destination, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;

        $list_out = (string)shell_exec($cmd_name . ' l ' . escapeshellarg($archive) . ' 2>&1');
        $lines = explode("\\n", $list_out);
        $files_to_extract = [];
        $parsing = false;
        foreach ($lines as $line) {
            if (preg_match('/^-+/', $line)) { $parsing = !$parsing; continue; }
            if ($parsing && preg_match('/^(\\d{4}-\\d{2}-\\d{2}\\s+\\d{2}:\\d{2}:\\d{2})\\s+([D\\.]{5})\\s+(\\d+)\\s+(\\d+)?\\s+(.+)$/', trim($line), $m)) {
                $mtime = strtotime($m[1]);
                $is_dir = strpos($m[2], 'D') !== false;
                $filename = trim($m[5]);
                $check = validateArchiveEntryPath($filename, $dest_clean, $base_jail, $force_unsafe);
                if (!$check['ok']) return $check;
                if (!$is_dir) {
                    $files_to_extract[] = ['name' => $filename, 'target' => $check['target'], 'mtime' => $mtime];
                }
            }
        }

        $total = count($files_to_extract);
        writeProgress(0, $total, 'extracting', $task_id, 'files');
        $i = 0; $extracted = 0; $skipped = 0;
        foreach ($files_to_extract as $f) {
            $target_file = $f['target'];
            if (is_file($target_file)) {
                if ($overwrite_mode === 'skip') {
                    $skipped++; $i++;
                    if ($i % 5 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                    continue;
                } elseif ($overwrite_mode === 'older' && $f['mtime'] <= filemtime($target_file)) {
                    $skipped++; $i++;
                    if ($i % 5 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
                    continue;
                }
            }
            $cmd = $cmd_name . ' x -y -o' . escapeshellarg(dirname($target_file)) . ' ' . escapeshellarg($archive) . ' ' . escapeshellarg($f['name']) . ' 2>&1';
            shell_exec($cmd);
            $extracted++; $i++;
            if ($i % 5 === 0 || $i === $total) writeProgress($i, $total, 'extracting', $task_id, 'files');
        }
        clearProgress($task_id);
        return ['ok' => true, 'extracted' => $extracted, 'skipped' => $skipped, 'total' => $total];
    }
}

class Zipper {
    public static $total_files = 0;
    public static $added_files = 0;
    public static $task_id = 'default';

    public static function zipDir($sourcePath, $outZipPath, $task_id = 'default') {
        if (!extension_loaded('zip')) return false;
        self::$task_id = $task_id;
        self::$total_files = countFilesRecursive($sourcePath);
        self::$added_files = 0;
        writeProgress(0, self::$total_files, 'compressing', self::$task_id, 'files');

        $z = new ZipArchive();
        if ($z->open($outZipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) return false;

        $realSourcePath = realpath($sourcePath);
        if ($sourcePath === '.' || $realSourcePath === realpath(__DIR__)) {
            self::dirToZip($realSourcePath, $z, strlen($realSourcePath) + 1, '');
        } else {
            $parentPath = dirname($realSourcePath);
            $cutLength = strlen($parentPath) + 1;
            if (is_file($realSourcePath)) {
                $z->addFile($realSourcePath, basename($realSourcePath));
                self::$added_files++;
                writeProgress(self::$added_files, self::$total_files, 'compressing', self::$task_id, 'files');
            } elseif (is_dir($realSourcePath)) {
                $baseDirName = basename($realSourcePath);
                $z->addEmptyDir($baseDirName);
                self::dirToZip($realSourcePath, $z, $cutLength, $baseDirName);
            }
        }
        $res = $z->close();
        clearProgress(self::$task_id);
        return $res;
    }

    private static function dirToZip($folder, &$zipFile, $cutLength, $archiveRoot = '') {
        $handle = opendir($folder);
        if (!$handle) return;
        $script_name = basename(__FILE__);

        while (false !== ($f = readdir($handle))) {
            if ($f === '.' || $f === '..' || $f === '.sessions') continue;
            $filePath = $folder . '/' . $f;
            if (is_link($filePath)) continue;
            $realFilePath = realpath($filePath);
            if ($realFilePath === false) continue;

            if (basename($realFilePath) === $script_name || preg_match('/^zipper-.*\\.zip$/', basename($realFilePath))) {
                continue;
            }

            $localPath = substr($realFilePath, $cutLength);
            if ($archiveRoot !== '') $localPath = $archiveRoot . '/' . ltrim($localPath, '/');
            $localPath = str_replace('\\\\', '/', $localPath);

            if (is_file($realFilePath)) {
                $zipFile->addFile($realFilePath, $localPath);
                self::$added_files++;
                if (self::$added_files % 10 === 0 || self::$added_files === self::$total_files) {
                    writeProgress(self::$added_files, self::$total_files, 'compressing', self::$task_id, 'files');
                }
            } elseif (is_dir($realFilePath)) {
                $zipFile->addEmptyDir($localPath);
                self::dirToZip($realFilePath, $zipFile, $cutLength, $archiveRoot);
            }
        }
        closedir($handle);
    }
}

$mem_bytes = parseIniBytes(ini_get('memory_limit'));
$mem_ok = ($mem_bytes === -1 || $mem_bytes >= 128 * 1024 * 1024);
$exec_time = (int)ini_get('max_execution_time');
$exec_ok = ($exec_time === 0 || $exec_time >= 60);
?>
<!DOCTYPE html>
<html lang="<?php echo htmlspecialchars($lang, ENT_QUOTES, 'UTF-8'); ?>">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <meta name="referrer" content="no-referrer">
  <title>MegaUnzipper Pro v2.0.0</title>
  <style>
    :root {
      --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --glass-bg: rgba(18, 16, 32, 0.72);
      --glass-bg-hover: rgba(28, 24, 48, 0.85);
      --glass-bg-active: rgba(14, 11, 26, 0.94);
      --glass-border: rgba(255, 255, 255, 0.09);
      --glass-border-glow: rgba(99, 102, 241, 0.45);
      --text-main: #F1EFF7;
      --text-muted: #9C98B3;
      --grad-cyan: #38bdf8;
      --grad-blue: #6366f1;
      --grad-purple: #8b5cf6;
      --grad-pink: #ec4899;
    }
    body { font-family: var(--font-sans); font-size: 14px; color: var(--text-main); background: linear-gradient(135deg, #040209 0%, #0d061f 40%, #071026 80%, #02141f 100%); background-attachment: fixed; margin: 0; padding: 36px 24px 100px 24px; display: flex; justify-content: center; align-items: center; min-height: 100vh; box-sizing: border-box; -webkit-font-smoothing: antialiased; }
    .container { width: 100%; max-width: 1180px; }
    .app-header { margin-bottom: 34px; text-align: center; }
    .brand-lockup { display: inline-flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 8px; }
    .brand-svg { width: 42px; height: 42px; flex-shrink: 0; }
    .app-header h1 { font-weight: 800; font-size: 36px; margin: 0; letter-spacing: -0.8px; background: linear-gradient(90deg, var(--grad-cyan), var(--grad-blue), var(--grad-pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .app-header p { color: var(--text-muted); margin: 0 auto; font-size: 14px; }
    .auth-wrapper { max-width: 400px; width: 100%; margin: 0 auto; background: var(--glass-bg); backdrop-filter: blur(22px); border: 1px solid var(--glass-border); border-radius: 22px; padding: 36px; box-shadow: 0 30px 60px rgba(0,0,0,0.45); box-sizing: border-box; }
    .svg-defs { position: absolute; width: 0; height: 0; }
    .grid-flex-container { display: flex; flex-wrap: wrap; gap: 18px; }
    .app-card { flex: 1 1 calc(33.333% - 12px); min-width: 280px; background: var(--glass-bg); backdrop-filter: blur(20px); border: 1px solid var(--glass-border); border-radius: 18px; overflow: hidden; box-shadow: 0 15px 35px rgba(0,0,0,0.22); transition: all 0.28s ease; cursor: pointer; }
    .app-card:hover { background: var(--glass-bg-hover); border-color: rgba(255,255,255,0.16); transform: translateY(-3px); }
    .card-trigger-header { padding: 22px; display: flex; align-items: center; gap: 15px; user-select: none; }
    .card-icon-frame { width: 50px; height: 50px; border-radius: 13px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: center; align-items: center; flex-shrink: 0; }
    .card-icon-frame svg { width: 26px; height: 26px; }
    .card-meta-title h2 { font-weight: 700; font-size: 17px; margin: 0 0 3px 0; color: #FFF; }
    .card-meta-title p { margin: 0; color: var(--text-muted); font-size: 12px; }
    .card-runtime-content { max-height: 0; opacity: 0; visibility: hidden; overflow: hidden; }
    .inner-card-body { padding: 0 24px 26px 24px; }
    .app-card.active-expanded { flex: 1 1 100%; background: var(--glass-bg-active); border-color: var(--glass-border-glow); box-shadow: 0 26px 56px rgba(0,0,0,0.45); cursor: default; transform: none; }
    .app-card.active-expanded .card-runtime-content { max-height: 2600px; opacity: 1; visibility: visible; transition: max-height 0.4s ease, opacity 0.25s ease; }
    .grid-flex-container.has-active .app-card:not(.active-expanded) { flex: 1 1 calc(33.333% - 14px); opacity: 0.65; }
    @media(max-width: 900px) { .app-card, .grid-flex-container.has-active .app-card:not(.active-expanded) { flex: 1 1 calc(50% - 10px); } }
    @media(max-width: 620px) { .app-card, .grid-flex-container.has-active .app-card:not(.active-expanded) { flex: 1 1 100%; } }
    label { display: block; font-weight: 600; font-size: 13px; margin-bottom: 7px; color: #FFF; }
    .form-group { margin-bottom: 18px; }
    .form-field, .select { width: 100%; box-sizing: border-box; padding: 12px 15px; background: rgba(0,0,0,0.32); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; color: #FFF; font-family: var(--font-sans); font-size: 14px; outline: none; transition: border-color 0.2s ease; }
    .select { cursor: pointer; appearance: none; -webkit-appearance: none; -moz-appearance: none; padding-right: 44px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%239C98B3' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 16px center; background-size: 16px 16px; }
    .form-field:focus, .select:focus { border-color: var(--grad-blue); box-shadow: 0 0 0 3px rgba(99,102,241,0.18); }
    .select option { background: #120E22; color: #F1EFF7; }
    .form-field.chmod-text-field { width: 78px; text-align: center; font-family: var(--font-mono); font-size: 15px; font-weight: 700; padding: 10px; cursor: pointer; }
    .form-field.chmod-text-field.focused-context { border-color: var(--grad-cyan); background: rgba(56,189,248,0.08); }
    .info { font-size: 12px; color: var(--text-muted); margin: 6px 0 0 0; line-height: 1.45; }
    .current-chmod-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 12px 15px; border-radius: 10px; background: rgba(56,189,248,0.08); border: 1px solid rgba(56,189,248,0.25); font-size: 12.5px; color: #e2e8f0; margin-bottom: 16px; }
    .current-chmod-banner code { font-family: var(--font-mono); background: rgba(0,0,0,0.35); padding: 2px 7px; border-radius: 5px; color: var(--grad-cyan); font-weight: 700; }
    .submit { padding: 12px 24px; background: linear-gradient(90deg, #6366f1, #38bdf8); color: #FFF; border: none; border-radius: 10px; font-weight: 700; cursor: pointer; font-size: 14px; transition: transform 0.15s ease, box-shadow 0.2s ease; }
    .submit:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(56,189,248,0.28); }
    .submit-delete { background: linear-gradient(90deg, #FF453A, #FF9500); }
    .submit-chmod { background: linear-gradient(90deg, #8b5cf6, #ec4899); }
    .chmod-panel { background: rgba(0,0,0,0.18); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 18px; margin-top: 14px; }
    .chmod-inputs-row { display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 16px; background: rgba(255,255,255,0.02); padding: 14px; border-radius: 10px; border: 1px dashed rgba(255,255,255,0.12); }
    .chmod-input-container { display: flex; align-items: center; gap: 10px; }
    .chmod-input-container label { margin-bottom: 0; color: var(--text-muted); }
    .chmod-input-container label.active-label { color: #FFF; }
    .chmod-table { width: 100%; border-collapse: collapse; }
    .chmod-table th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: var(--text-muted); padding: 8px 6px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .chmod-table td { padding: 9px 6px; }
    .chmod-table td:first-child { font-weight: 700; color: #FFF; width: 110px; }
    .checkbox-label { display: inline-flex; align-items: center; cursor: pointer; user-select: none; }
    .checkbox-label input { position: absolute; opacity: 0; width: 0; height: 0; }
    .checkmark { height: 20px; width: 20px; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; position: relative; flex-shrink: 0; }
    .checkbox-label input:checked ~ .checkmark { background: linear-gradient(135deg, var(--grad-blue), var(--grad-cyan)); border-color: transparent; }
    .checkbox-label input:checked ~ .checkmark:after { content: ""; position: absolute; left: 7px; top: 3px; width: 4px; height: 9px; border: solid #030C1B; border-width: 0 2px 2px 0; transform: rotate(45deg); }
    .server-table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    .server-table th { text-align: left; color: var(--text-muted); padding: 10px; border-bottom: 1px solid var(--glass-border); text-transform: uppercase; font-size: 11px; }
    .server-table td { padding: 11px 10px; border-bottom: 1px solid rgba(255,255,255,0.04); font-family: var(--font-mono); font-size: 13px; }
    .server-status { padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    .server-status-ok { background: rgba(48,209,88,0.16); color: #30d158; }
    .server-status-warn { background: rgba(255,149,0,0.16); color: #ff9500; }
    footer { position: fixed; bottom: 0; left: 0; width: 100%; background: rgba(13,10,24,0.88); backdrop-filter: blur(18px); border-top: 1px solid var(--glass-border); padding: 14px 20px; box-sizing: border-box; z-index: 9999; display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; }
    .footer-content { font-size: 12px; letter-spacing: 0.6px; color: var(--text-muted); }
    .logout-btn { background: rgba(255,69,58,0.16); border: 1px solid rgba(255,69,58,0.35); color: #FF453A; padding: 6px 12px; border-radius: 8px; font-size: 11px; text-transform: uppercase; font-weight: 700; text-decoration: none; cursor: pointer; }
    .logout-btn:hover { background: #FF453A; color: #FFF; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(6,4,10,0.85); backdrop-filter: blur(16px); display: flex; justify-content: center; align-items: center; z-index: 100000; padding: 16px; }
    .modal-box { background: var(--glass-bg-active); border: 1px solid var(--glass-border-glow); border-radius: 22px; padding: 30px; width: 100%; max-width: 480px; text-align: center; box-shadow: 0 28px 60px rgba(0,0,0,0.6); }
    .modal-details-list { background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px 16px; margin: 16px 0 20px 0; text-align: left; font-size: 13px; }
    .modal-detail-row { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .modal-detail-row:last-child { border-bottom: none; }
    .modal-detail-label { color: var(--text-muted); flex-shrink: 0; }
    .modal-detail-val { color: #fff; font-family: var(--font-mono); font-size: 12.5px; text-align: right; word-break: break-all; }
    .btn-cancel { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #fff; padding: 10px 18px; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>

<svg class="svg-defs">
  <defs>
    <linearGradient id="logoGradPhp" x1="0" y1="20" x2="40" y2="20" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#38bdf8"/><stop offset="0.45" stop-color="#6366f1"/><stop offset="0.9" stop-color="#ec4899"/></linearGradient>
    <linearGradient id="gradUnzip" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38bdf8" /><stop offset="100%" stop-color="#6366f1" /></linearGradient>
    <linearGradient id="gradFixer" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b5cf6" /><stop offset="100%" stop-color="#ec4899" /></linearGradient>
    <linearGradient id="gradZip" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#34d399" /><stop offset="100%" stop-color="#38bdf8" /></linearGradient>
    <linearGradient id="gradCms" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fbbf24" /><stop offset="100%" stop-color="#ec4899" /></linearGradient>
  </defs>
</svg>

<?php
$brand_logo_svg = '<svg class="brand-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path fill="url(#logoGradPhp)" d="M24.2,26.1c.5-.7.9-1.5,1.6-2.1v2.4c0,.3-.3.5-.5.7l-9.6,5.6-.5.3v2.3l2.5-1.5,5.2-3,4.9-2.8v-5c.4-.2.8-.3,1.3-.3v5.6c0,.2-.1.5-.3.6l-3.4,2-10.3,5.9c-.2,0-.5.3-.6.2l-2.6-1.4L.4,28.9c-.2-.1-.4-.4-.4-.6V11.8c0-.3.1-.5.4-.7l3.8-2.2,3.2-1.8,6.8-3.9c.2-.1.5-.1.7,0l8,4.6,3.8,2.2,1.9,1c.2.1.5.3.5.6v6.4l-1.3.4v-5.7s-4.3,2.5-4.3,2.5l2.1,1.2c.2.1.3.3.3.5v2.6c-1,.6-1.7,1.4-2.4,2.4l-8.7,5c-.1,0-.3,0-.4,0l-4.8-2.8-3.5-2-1.1.6,3.2,1.8,6.3,3.7,8-4.6c-.4,1.2-1,3.1,0,3.5.4.2.9,0,1.2-.3l.5-.8h0ZM14.4,18.8c.2.1.4,0,.5-.1l9.8-5.6,2.4-1.4-5-2.9-7.6-4.4-9.8,5.7-2.8,1.6,4.4,2.5,3.6,2,4.4,2.6h0ZM3.6,22.2l1.3-.7-1.3-.8c0,0-.2-.2-.3-.3v-3.4c0-.2.1-.4.3-.5l2.2-1.2-2-1.1-2.3-1.4v15.2l3.6,2.1,9.1,5.2v-2.2l-2.2-1.3-8-4.6c-.3-.2-.5-.5-.5-.9v-3.6c0-.1.2-.3.3-.4h0ZM15.2,22.1l8.9-5.1-1.8-1.1-7.1,4v2.2h0ZM14,22.1v-2.2l-7.1-4-1.8,1.1,2.9,1.7,6,3.4h0Z"/><path fill="url(#logoGradPhp)" d="M34.1,21.6c-2.7-.3-5.6-.2-8,1.1-1.3.7-2.2,2.1-2.9,3.5,0,0-.2.1-.3.1.3-3,2-5.7,4.8-6.9,1.4-.6,2.8-.8,4.3-.9h2.1v-2.5l5.8,3.7s.1.1.1.1v.2c0,0-2,1.2-2,1.2l-3.6,2.4h-.2c0,0-.1-.1-.1-.2v-2h0Z"/><path fill="url(#logoGradPhp)" d="M22.4,12.1l-7.8,4.5-1.7-.9-6.3-3.6c-.1,0-.2-.3-.2-.4s.1-.3.3-.4l7.7-4.5c.2-.1.4,0,.6,0l3.7,2.2,3.8,2.2c.1,0,.3.3.3.4,0,.1,0,.4-.2.5h0Z"/></svg>';
?>

<?php if (!isset($_SESSION['mega_auth']) || $_SESSION['mega_auth'] !== true): ?>
  <div class="auth-wrapper">
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="margin-bottom: 12px;"><?php echo $brand_logo_svg; ?></div>
      <h2 style="font-weight: 800; font-size: 25px; margin: 0; background: linear-gradient(90deg, var(--grad-cyan), var(--grad-blue)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"><?php echo htmlspecialchars(__('login_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
      <p style="color: var(--text-muted); font-size: 13px; margin: 6px 0 0 0;"><?php echo htmlspecialchars(__('login_subtitle'), ENT_QUOTES, 'UTF-8'); ?></p>
    </div>
    <?php if (isset($auth_error)): ?>
      <div style="color: #FF453A; font-size: 13px; text-align: center; margin-bottom: 18px; font-weight: 700;"><?php echo htmlspecialchars($auth_error, ENT_QUOTES, 'UTF-8'); ?></div>
    <?php endif; ?>
    <form action="" method="POST">
      <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
      <div class="form-group">
        <label for="auth_user"><?php echo htmlspecialchars(__('user'), ENT_QUOTES, 'UTF-8'); ?></label>
        <input type="text" id="auth_user" name="auth_user" class="form-field" placeholder="admin" required autocomplete="off" />
      </div>
      <div class="form-group">
        <label for="auth_pass"><?php echo htmlspecialchars(__('pass'), ENT_QUOTES, 'UTF-8'); ?></label>
        <input type="password" id="auth_pass" name="auth_pass" class="form-field" placeholder="••••••••" required />
      </div>
      <button type="submit" name="auth_login" class="submit" style="width: 100%; margin-top: 6px;"><?php echo htmlspecialchars(__('btn_login'), ENT_QUOTES, 'UTF-8'); ?></button>
    </form>
  </div>
<?php else: ?>
  <div class="container">
    <div class="app-header">
      <div class="brand-lockup">
        <?php echo $brand_logo_svg; ?>
        <h1>MegaUnzipper <span style="font-size:18px; color:var(--grad-cyan); font-weight:400;">Pro v2.0</span></h1>
      </div>
      <p><?php echo htmlspecialchars(__('app_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
      <?php if ($max_lifetime_seconds > 0): ?>
      <div style="margin-top: 14px; display: inline-block; padding: 6px 14px; background: rgba(255,69,58,0.09); border: 1px solid rgba(255,69,58,0.22); border-radius: 20px; font-size: 12px;">
        <?php echo htmlspecialchars(__('timer_text'), ENT_QUOTES, 'UTF-8'); ?><span id="countdown-timer" style="font-family: var(--font-mono); font-weight: 700; color: #FF453A;">--:--:--</span>
      </div>
      <?php endif; ?>
    </div>

    <form action="" method="POST" id="mainToolsForm">
      <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
      <div class="grid-flex-container" id="gridFlexModule">

        <!-- 1. UNZIP -->
        <div class="app-card active-expanded" data-card-id="unzip">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="url(#gradUnzip)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5" rx="1"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('card_unzip_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('card_unzip_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label for="zipfile"><?php echo htmlspecialchars(__('select_archive'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="zipfile" id="zipfile" class="select">
                  <?php if (empty($unzipper->zipfiles)): ?>
                    <option value=""><?php echo htmlspecialchars(__('no_archives'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php else: ?>
                    <?php foreach ($unzipper->zipfiles as $zip): ?>
                      <option value="<?php echo htmlspecialchars($zip, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($zip, ENT_QUOTES, 'UTF-8'); ?></option>
                    <?php endforeach; ?>
                  <?php endif; ?>
                </select>
              </div>
              <div class="form-group">
                <label for="extpath"><?php echo htmlspecialchars(__('dest_folder'), ENT_QUOTES, 'UTF-8'); ?></label>
                <input type="text" name="extpath" id="extpath" class="form-field" placeholder="<?php echo htmlspecialchars(__('placeholder_dest_folder'), ENT_QUOTES, 'UTF-8'); ?>" />
                <p class="info"><?php echo htmlspecialchars(__('dest_folder_info'), ENT_QUOTES, 'UTF-8'); ?></p>
              </div>
              <div class="form-group">
                <label for="unzip_overwrite"><?php echo htmlspecialchars(__('overwrite_mode'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="unzip_overwrite" id="unzip_overwrite" class="select">
                  <option value="skip"><?php echo htmlspecialchars(__('overwrite_skip'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <option value="overwrite"><?php echo htmlspecialchars(__('overwrite_all'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <option value="older"><?php echo htmlspecialchars(__('overwrite_older'), ENT_QUOTES, 'UTF-8'); ?></option>
                </select>
              </div>
              ${enableSafeExtraction ? `<div class="form-group" style="background:rgba(255,149,0,0.06); border:1px solid rgba(255,149,0,0.22); padding:14px; border-radius:10px;">
                <label class="checkbox-label" style="margin-bottom:0; color:#ff9500; font-size:13px;">
                  <input type="checkbox" name="force_unsafe_extract" id="force_unsafe_extract" value="1">
                  <span class="checkmark" style="margin-right:10px;"></span>
                  <?php echo htmlspecialchars(__('force_unsafe'), ENT_QUOTES, 'UTF-8'); ?>
                </label>
                <p class="info" style="margin-left:30px;"><?php echo htmlspecialchars(__('safe_extraction_info'), ENT_QUOTES, 'UTF-8'); ?></p>
              </div>` : ''}
              <div class="chmod-panel" data-matrix-group="unzipper">
                <p class="info" style="margin:0 0 12px 0; color: var(--grad-cyan);"><?php echo htmlspecialchars(__('chmod_after_unzip'), ENT_QUOTES, 'UTF-8'); ?></p>
                <div class="chmod-inputs-row">
                  <div class="chmod-input-container">
                    <label id="lbl_dir_chmod" for="dir_chmod" class="active-label"><?php echo htmlspecialchars(__('folders'), ENT_QUOTES, 'UTF-8'); ?></label>
                    <input type="text" id="dir_chmod" name="dir_chmod" class="form-field chmod-text-field focused-context" value="755" maxlength="3" readonly />
                  </div>
                  <div class="chmod-input-container">
                    <label id="lbl_file_chmod" for="file_chmod"><?php echo htmlspecialchars(__('files'), ENT_QUOTES, 'UTF-8'); ?></label>
                    <input type="text" id="file_chmod" name="file_chmod" class="form-field chmod-text-field" value="644" maxlength="3" readonly />
                  </div>
                </div>
                <table class="chmod-table">
                  <thead><tr><th><?php echo htmlspecialchars(__('scope'), ENT_QUOTES, 'UTF-8'); ?></th><th>Read (4)</th><th>Write (2)</th><th>Execute (1)</th></tr></thead>
                  <tbody>
                    <tr><td><?php echo htmlspecialchars(__('owner'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="ur"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="uw"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ux"><span class="checkmark"></span></label></td></tr>
                    <tr><td><?php echo htmlspecialchars(__('group'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="gr"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="gw"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="gx"><span class="checkmark"></span></label></td></tr>
                    <tr><td><?php echo htmlspecialchars(__('others'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="or"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ow"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ox"><span class="checkmark"></span></label></td></tr>
                  </tbody>
                </table>
              </div>
              <div style="margin-top: 20px;">
                <input type="submit" name="dounzip" class="submit" value="<?php echo htmlspecialchars(__('btn_unzip'), ENT_QUOTES, 'UTF-8'); ?>" />
              </div>
            </div>
          </div>
        </div>

        <!-- 2. CHMOD WITH LIVE INSPECTION -->
        <div class="app-card" data-card-id="fixer">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="url(#gradFixer)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('card_chmod_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('card_chmod_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label for="chmodpath"><?php echo htmlspecialchars(__('select_target'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="chmodpath" id="chmodpath" class="select">
                  <option value="."><?php echo htmlspecialchars(__('root_dir'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php foreach ($unzipper->directories as $dir): ?>
                    <option value="<?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php endforeach; ?>
                </select>
              </div>
              <div id="currentChmodInfo" class="current-chmod-banner">
                <span><?php echo htmlspecialchars(__('current_chmod_label'), ENT_QUOTES, 'UTF-8'); ?></span> <code id="currentDirPerm">...</code> <span id="currentFilePermWrap"></span>
              </div>
              <div class="chmod-panel" data-matrix-group="fixer">
                <p class="info" style="margin:0 0 12px 0; color: var(--grad-pink);"><?php echo htmlspecialchars(__('new_matrix'), ENT_QUOTES, 'UTF-8'); ?></p>
                <div class="chmod-inputs-row">
                  <div class="chmod-input-container">
                    <label id="lbl_fix_dir_chmod" for="fix_dir_chmod" class="active-label"><?php echo htmlspecialchars(__('folders'), ENT_QUOTES, 'UTF-8'); ?></label>
                    <input type="text" id="fix_dir_chmod" name="fix_dir_chmod" class="form-field chmod-text-field focused-context" value="755" maxlength="3" readonly />
                  </div>
                  <div class="chmod-input-container">
                    <label id="lbl_fix_file_chmod" for="fix_file_chmod"><?php echo htmlspecialchars(__('files'), ENT_QUOTES, 'UTF-8'); ?></label>
                    <input type="text" id="fix_file_chmod" name="fix_file_chmod" class="form-field chmod-text-field" value="644" maxlength="3" readonly />
                  </div>
                </div>
                <table class="chmod-table">
                  <thead><tr><th><?php echo htmlspecialchars(__('scope'), ENT_QUOTES, 'UTF-8'); ?></th><th>Read (4)</th><th>Write (2)</th><th>Execute (1)</th></tr></thead>
                  <tbody>
                    <tr><td><?php echo htmlspecialchars(__('owner'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="ur"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="uw"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ux"><span class="checkmark"></span></label></td></tr>
                    <tr><td><?php echo htmlspecialchars(__('group'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="gr"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="gw"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="gx"><span class="checkmark"></span></label></td></tr>
                    <tr><td><?php echo htmlspecialchars(__('others'), ENT_QUOTES, 'UTF-8'); ?></td><td><label class="checkbox-label"><input type="checkbox" data-role="or"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ow"><span class="checkmark"></span></label></td><td><label class="checkbox-label"><input type="checkbox" data-role="ox"><span class="checkmark"></span></label></td></tr>
                  </tbody>
                </table>
              </div>
              <div style="margin-top: 20px;">
                <input type="submit" name="dochmod" class="submit submit-chmod" value="<?php echo htmlspecialchars(__('btn_chmod'), ENT_QUOTES, 'UTF-8'); ?>" />
              </div>
            </div>
          </div>
        </div>

        <!-- 3. ZIP -->
        <div class="app-card" data-card-id="zipper">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="url(#gradZip)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3 21 12 17 21 21"></polyline><polyline points="12 3 12 17"></polyline></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('card_zip_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('card_zip_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label for="zippath"><?php echo htmlspecialchars(__('select_zip_target'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="zippath" id="zippath" class="select">
                  <option value="."><?php echo htmlspecialchars(__('compress_all'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php foreach ($unzipper->directories as $dir): ?>
                    <option value="<?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php endforeach; ?>
                </select>
              </div>
              <div class="form-group">
                <label for="zipsuffix"><?php echo htmlspecialchars(__('suffix'), ENT_QUOTES, 'UTF-8'); ?></label>
                <input type="text" name="zipsuffix" id="zipsuffix" class="form-field" placeholder="<?php echo htmlspecialchars(__('placeholder_suffix'), ENT_QUOTES, 'UTF-8'); ?>" />
              </div>
              <input type="submit" name="dozip" class="submit" value="<?php echo htmlspecialchars(__('btn_zip'), ENT_QUOTES, 'UTF-8'); ?>" />
            </div>
          </div>
        </div>

        <!-- 4. REMOTE URL DOWNLOADER (SEPARATE CARD) -->
        <div class="app-card" data-card-id="remote_download">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="url(#gradUnzip)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('remote_downloader_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('remote_downloader_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label for="download_url"><?php echo htmlspecialchars(__('download_url'), ENT_QUOTES, 'UTF-8'); ?></label>
                <input type="url" name="download_url" id="download_url" class="form-field" placeholder="https://example.com/archive.zip" />
              </div>
              <div class="form-group">
                <label for="download_path"><?php echo htmlspecialchars(__('save_as'), ENT_QUOTES, 'UTF-8'); ?></label>
                <input type="text" name="download_path" id="download_path" class="form-field" placeholder="<?php echo htmlspecialchars(__('placeholder_package'), ENT_QUOTES, 'UTF-8'); ?>" />
              </div>
              <button type="button" id="btn_run_download" class="submit"><?php echo htmlspecialchars(__('btn_download'), ENT_QUOTES, 'UTF-8'); ?></button>
            </div>
          </div>
        </div>

        <!-- 5. 1-CLICK CMS INSTALLER (SEPARATE CARD) -->
        <div class="app-card" data-card-id="cms_installer">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="url(#gradCms)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('cms_installer_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('cms_installer_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label for="app_key"><?php echo htmlspecialchars(__('select_app'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="app_key" id="app_key" class="select">
                  <option value=""><?php echo htmlspecialchars(__('select_app_default'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php foreach ($installer_apps as $key => $app): ?>
                    <option value="<?php echo htmlspecialchars($key, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($app['name'], ENT_QUOTES, 'UTF-8'); ?></option>
                  <?php endforeach; ?>
                </select>
                <div id="app_url_status_text" style="font-size: 12px; margin-top: 7px; color: var(--text-muted); display: none;"></div>
              </div>
              <div class="form-group">
                <label for="install_path"><?php echo htmlspecialchars(__('install_dir'), ENT_QUOTES, 'UTF-8'); ?></label>
                <input type="text" name="install_path" id="install_path" class="form-field" placeholder="<?php echo htmlspecialchars(__('placeholder_install_dir'), ENT_QUOTES, 'UTF-8'); ?>" />
              </div>
              <div class="form-group">
                <label for="install_overwrite"><?php echo htmlspecialchars(__('overwrite_mode'), ENT_QUOTES, 'UTF-8'); ?></label>
                <select name="install_overwrite" id="install_overwrite" class="select">
                  <option value="skip"><?php echo htmlspecialchars(__('overwrite_skip'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <option value="overwrite"><?php echo htmlspecialchars(__('overwrite_all'), ENT_QUOTES, 'UTF-8'); ?></option>
                  <option value="older"><?php echo htmlspecialchars(__('overwrite_older'), ENT_QUOTES, 'UTF-8'); ?></option>
                </select>
              </div>
              <button type="button" id="btn_run_install" class="submit" style="background: linear-gradient(90deg, #4FACFE, #7F00FF);"><?php echo htmlspecialchars(__('btn_install'), ENT_QUOTES, 'UTF-8'); ?></button>
            </div>
          </div>
        </div>

        <!-- 6. DELETE -->
        <div class="app-card" data-card-id="deleter">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="#ff453a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('card_delete_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('card_delete_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <div class="form-group">
                <label><?php echo htmlspecialchars(__('select_del_targets'), ENT_QUOTES, 'UTF-8'); ?></label>
                <div style="max-height: 200px; overflow-y: auto; background: rgba(0,0,0,0.22); border: 1px solid var(--glass-border); border-radius: 10px; padding: 12px;">
                  <?php if (empty($unzipper->directories) && empty($unzipper->zipfiles)): ?>
                    <p style="color: var(--text-muted); margin: 0; font-size: 13px;"><?php echo htmlspecialchars(__('no_objects'), ENT_QUOTES, 'UTF-8'); ?></p>
                  <?php else: ?>
                    <?php if (!empty($unzipper->directories)): ?>
                      <div style="font-weight: 700; font-size: 12px; color: var(--grad-cyan); margin-bottom: 8px;"><?php echo htmlspecialchars(__('folders_optgroup'), ENT_QUOTES, 'UTF-8'); ?></div>
                      <?php foreach ($unzipper->directories as $dir): ?>
                        <label class="checkbox-label" style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-weight: 400;">
                          <input type="checkbox" name="delpaths[]" value="<?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?>" class="delete-checkbox" />
                          <span class="checkmark"></span>
                          <span><?php echo htmlspecialchars($dir, ENT_QUOTES, 'UTF-8'); ?><?php echo htmlspecialchars(__('folder_suffix'), ENT_QUOTES, 'UTF-8'); ?></span>
                        </label>
                      <?php endforeach; ?>
                    <?php endif; ?>
                    <?php if (!empty($unzipper->zipfiles)): ?>
                      <div style="font-weight: 700; font-size: 12px; color: var(--grad-blue); margin: 12px 0 8px 0;"><?php echo htmlspecialchars(__('zip_optgroup'), ENT_QUOTES, 'UTF-8'); ?></div>
                      <?php foreach ($unzipper->zipfiles as $zip): ?>
                        <label class="checkbox-label" style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-weight: 400;">
                          <input type="checkbox" name="delpaths[]" value="<?php echo htmlspecialchars($zip, ENT_QUOTES, 'UTF-8'); ?>" class="delete-checkbox" />
                          <span class="checkmark"></span>
                          <span><?php echo htmlspecialchars($zip, ENT_QUOTES, 'UTF-8'); ?></span>
                        </label>
                      <?php endforeach; ?>
                    <?php endif; ?>
                  <?php endif; ?>
                </div>
                <p class="info" style="color: #FF453A; font-weight: 700;"><?php echo htmlspecialchars(__('warning_undone'), ENT_QUOTES, 'UTF-8'); ?></p>
              </div>
              <button type="button" class="submit submit-delete" onclick="showDeleteConfirmModal()"><?php echo htmlspecialchars(__('btn_delete'), ENT_QUOTES, 'UTF-8'); ?></button>
            </div>
          </div>
        </div>

        ${enableServerInfoTab ? `<!-- 7. SERVER INFO -->
        <div class="app-card" data-card-id="serverinfo">
          <div class="card-trigger-header">
            <div class="card-icon-frame">
              <svg viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
            </div>
            <div class="card-meta-title">
              <h2><?php echo htmlspecialchars(__('card_server_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
              <p><?php echo htmlspecialchars(__('card_server_desc'), ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
          </div>
          <div class="card-runtime-content">
            <div class="inner-card-body">
              <table class="server-table">
                <thead>
                  <tr>
                    <th><?php echo htmlspecialchars(__('server_param_php'), ENT_QUOTES, 'UTF-8'); ?></th>
                    <th><?php echo htmlspecialchars(__('server_value_on_server'), ENT_QUOTES, 'UTF-8'); ?></th>
                    <th><?php echo htmlspecialchars(__('server_recommended'), ENT_QUOTES, 'UTF-8'); ?></th>
                    <th><?php echo htmlspecialchars(__('server_status'), ENT_QUOTES, 'UTF-8'); ?></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>PHP Version</td>
                    <td><?php echo htmlspecialchars(phpversion(), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td>&gt;= 8.1.0</td>
                    <td><span class="server-status <?php echo version_compare(PHP_VERSION, '8.1.0', '>=') ? 'server-status-ok' : 'server-status-warn'; ?>"><?php echo htmlspecialchars(version_compare(PHP_VERSION, '8.1.0', '>=') ? __('server_optimal') : __('server_warning'), ENT_QUOTES, 'UTF-8'); ?></span></td>
                  </tr>
                  <tr>
                    <td>memory_limit</td>
                    <td><?php echo htmlspecialchars((string)ini_get('memory_limit'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td>&gt;= 128M</td>
                    <td><span class="server-status <?php echo $mem_ok ? 'server-status-ok' : 'server-status-warn'; ?>"><?php echo htmlspecialchars($mem_ok ? __('server_compatible') : __('server_warning'), ENT_QUOTES, 'UTF-8'); ?></span></td>
                  </tr>
                  <tr>
                    <td>max_execution_time</td>
                    <td><?php echo $exec_time === 0 ? 'Unlimited' : ($exec_time . 's'); ?></td>
                    <td>&gt;= 60s</td>
                    <td><span class="server-status <?php echo $exec_ok ? 'server-status-ok' : 'server-status-warn'; ?>"><?php echo htmlspecialchars($exec_ok ? __('server_compatible') : __('server_warning'), ENT_QUOTES, 'UTF-8'); ?></span></td>
                  </tr>
                  <tr>
                    <td>upload_max_filesize</td>
                    <td><?php echo htmlspecialchars((string)ini_get('upload_max_filesize'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td>&gt;= 32M</td>
                    <td><span class="server-status">Info</span></td>
                  </tr>
                  <tr>
                    <td>post_max_size</td>
                    <td><?php echo htmlspecialchars((string)ini_get('post_max_size'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td>&gt;= upload</td>
                    <td><span class="server-status">Info</span></td>
                  </tr>
                  <tr>
                    <td><?php echo htmlspecialchars(__('server_zip_ext'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><?php echo htmlspecialchars(extension_loaded('zip') ? __('server_installed') : __('server_missing'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><?php echo htmlspecialchars(__('server_installed'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><span class="server-status <?php echo extension_loaded('zip') ? 'server-status-ok' : 'server-status-warn'; ?>"><?php echo htmlspecialchars(extension_loaded('zip') ? __('server_optimal') : __('server_critical'), ENT_QUOTES, 'UTF-8'); ?></span></td>
                  </tr>
                  <tr>
                    <td><?php echo htmlspecialchars(__('server_zlib_comp'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><?php echo htmlspecialchars(extension_loaded('zlib') ? __('server_active') : __('server_none'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><?php echo htmlspecialchars(__('server_active'), ENT_QUOTES, 'UTF-8'); ?></td>
                    <td><span class="server-status <?php echo extension_loaded('zlib') ? 'server-status-ok' : 'server-status-warn'; ?>"><?php echo htmlspecialchars(extension_loaded('zlib') ? __('server_optimal') : __('server_critical'), ENT_QUOTES, 'UTF-8'); ?></span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>` : ''}

      </div>
    </form>
  </div>
<?php endif; ?>

<footer>
  <div class="footer-content">MegaUnzipper Pro v2.0.0 &copy; <?php echo date('Y'); ?></div>
  <?php if (isset($_SESSION['mega_auth']) && $_SESSION['mega_auth'] === true): ?>
    <button type="button" class="logout-btn" onclick="showSelfDestructModal()"><?php echo htmlspecialchars(__('btn_self_destruct'), ENT_QUOTES, 'UTF-8'); ?></button>
    <a href="?logout=true" class="logout-btn"><?php echo htmlspecialchars(__('btn_logout'), ENT_QUOTES, 'UTF-8'); ?></a>
  <?php endif; ?>
</footer>

<!-- UNIFIED OPERATION PROGRESS & RESULT MODAL -->
<div id="operationModal" class="modal-overlay" style="display: none;">
  <div class="modal-box" id="operationModalBox">
    <div id="opModalIcon" style="width:64px; height:64px; border-radius:16px; margin:0 auto 18px auto; display:flex; align-items:center; justify-content:center; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3);"></div>
    <h2 id="opModalTitle" style="margin:0 0 8px 0; font-size:20px; color:#fff;"></h2>
    <p id="opModalMessage" style="color:var(--text-muted); font-size:13.5px; margin:0 0 18px 0; line-height:1.5; word-break:break-word;"></p>
    <div id="opProgressWrap">
      <div style="width:100%; height:9px; background:rgba(255,255,255,0.08); border-radius:6px; overflow:hidden; margin-bottom:10px;">
        <div id="opProgressBar" style="width:0%; height:100%; background:linear-gradient(90deg,#38bdf8,#6366f1); transition:width 0.2s ease;"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:12px;">
        <span id="opProgressCounter" style="color:var(--text-muted);">0 / 0</span>
        <span id="opProgressPercent" style="color:var(--grad-cyan); font-weight:700;">0%</span>
      </div>
    </div>
    <div id="opDetailsList" class="modal-details-list" style="display:none;"></div>
    <div id="opModalFooter" style="display:none; margin-top:18px;">
      <button type="button" id="opModalOkBtn" class="submit" style="width:100%;">OK</button>
    </div>
  </div>
</div>

<div id="deleteConfirmModal" class="modal-overlay" style="display: none;">
  <div class="modal-box" style="border-color: rgba(255,69,58,0.45);">
    <h2 style="margin: 0 0 8px 0; font-size: 20px;"><?php echo htmlspecialchars(__('confirm_delete_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
    <p style="color: var(--text-muted); font-size: 13px; margin: 0 0 14px 0;"><?php echo htmlspecialchars(__('warning_undone'), ENT_QUOTES, 'UTF-8'); ?></p>
    <div id="deleteModalList" style="max-height: 140px; overflow-y: auto; background: rgba(0,0,0,0.25); border-radius: 10px; padding: 12px; margin-bottom: 20px; text-align: left;"></div>
    <div style="display: flex; gap: 10px;">
      <button type="button" class="btn-cancel" onclick="closeDeleteModal()" style="flex: 1;"><?php echo htmlspecialchars(__('btn_cancel'), ENT_QUOTES, 'UTF-8'); ?></button>
      <button type="button" class="submit submit-delete" onclick="confirmDeleteAction()" style="flex: 1;"><?php echo htmlspecialchars(__('btn_delete_confirm'), ENT_QUOTES, 'UTF-8'); ?></button>
    </div>
  </div>
</div>

<div id="selfDestructConfirmModal" class="modal-overlay" style="display: none;">
  <div class="modal-box" style="border-color: rgba(255,69,58,0.45);">
    <h2 style="margin: 0 0 8px 0; font-size: 20px;"><?php echo htmlspecialchars(__('confirm_delete_title'), ENT_QUOTES, 'UTF-8'); ?></h2>
    <p style="color: #fff; font-size: 14px; margin: 0 0 22px 0; line-height: 1.5;"><?php echo htmlspecialchars(__('confirm_self_destruct'), ENT_QUOTES, 'UTF-8'); ?></p>
    <div style="display: flex; gap: 10px;">
      <button type="button" class="btn-cancel" onclick="closeSelfDestructModal()" style="flex: 1;"><?php echo htmlspecialchars(__('btn_cancel'), ENT_QUOTES, 'UTF-8'); ?></button>
      <button type="button" class="submit submit-delete" onclick="confirmSelfDestructAction()" style="flex: 1;"><?php echo htmlspecialchars(__('btn_delete_confirm'), ENT_QUOTES, 'UTF-8'); ?></button>
    </div>
  </div>
</div>

<script>
  const installerApps = <?php echo json_encode($installer_apps); ?>;
  const initialFlash = <?php echo json_encode($flash_data); ?>;
  const execTimeLabel = <?php echo json_encode(__('exec_time')); ?>;

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function formatBytesJs(b) {
    if (!b || b <= 0) return '0 B';
    const u = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(u.length - 1, Math.floor(Math.log(b) / Math.log(1024)));
    return (b / Math.pow(1024, i)).toFixed(2) + ' ' + u[i];
  }

  // Card Accordion
  const gridContainer = document.getElementById('gridFlexModule');
  const cards = document.querySelectorAll('.app-card');
  if (gridContainer && cards.length > 0) {
    const savedId = localStorage.getItem('mega_active_card');
    if (savedId) {
      const target = document.querySelector('.app-card[data-card-id="' + savedId + '"]');
      if (target) {
        cards.forEach(c => c.classList.remove('active-expanded'));
        target.classList.add('active-expanded');
        gridContainer.classList.add('has-active');
      }
    } else if (document.querySelector('.app-card.active-expanded')) {
      gridContainer.classList.add('has-active');
    }
    cards.forEach(card => {
      card.querySelector('.card-trigger-header').addEventListener('click', () => {
        if (card.classList.contains('active-expanded')) return;
        cards.forEach(c => c.classList.remove('active-expanded'));
        card.classList.add('active-expanded');
        gridContainer.classList.add('has-active');
        const id = card.getAttribute('data-card-id');
        if (id) localStorage.setItem('mega_active_card', id);
      });
    });
  }

  // CHMOD Matrix Controller
  const matrixControllers = {};
  function setupMatrixGroup(groupSelector, ids) {
    const container = document.querySelector('[data-matrix-group="' + groupSelector + '"]');
    if (!container) return;
    let activeId = ids[0];
    const inputs = ids.map(id => document.getElementById(id));
    const cbs = container.querySelectorAll('input[type="checkbox"]');
    function syncFromInput() {
      const val = document.getElementById(activeId).value.trim();
      if (val.length !== 3 || isNaN(val)) return;
      const u = parseInt(val[0], 10), g = parseInt(val[1], 10), o = parseInt(val[2], 10);
      cbs.forEach(cb => {
        const r = cb.getAttribute('data-role');
        cb.checked = (r === 'ur' && (u & 4)) || (r === 'uw' && (u & 2)) || (r === 'ux' && (u & 1))
          || (r === 'gr' && (g & 4)) || (r === 'gw' && (g & 2)) || (r === 'gx' && (g & 1))
          || (r === 'or' && (o & 4)) || (r === 'ow' && (o & 2)) || (r === 'ox' && (o & 1));
      });
    }
    function syncToInput() {
      let u = 0, g = 0, o = 0;
      cbs.forEach(cb => {
        if (!cb.checked) return;
        const r = cb.getAttribute('data-role');
        if (r === 'ur') u += 4; if (r === 'uw') u += 2; if (r === 'ux') u += 1;
        if (r === 'gr') g += 4; if (r === 'gw') g += 2; if (r === 'gx') g += 1;
        if (r === 'or') o += 4; if (r === 'ow') o += 2; if (r === 'ox') o += 1;
      });
      document.getElementById(activeId).value = '' + u + g + o;
    }
    inputs.forEach(inp => {
      inp.addEventListener('click', e => {
        e.stopPropagation();
        inputs.forEach(i => {
          i.classList.remove('focused-context');
          const lbl = document.getElementById('lbl_' + i.id);
          if (lbl) lbl.classList.remove('active-label');
        });
        inp.classList.add('focused-context');
        const lbl = document.getElementById('lbl_' + inp.id);
        if (lbl) lbl.classList.add('active-label');
        activeId = inp.id;
        syncFromInput();
      });
    });
    cbs.forEach(cb => cb.addEventListener('change', syncToInput));
    syncFromInput();
    matrixControllers[groupSelector] = { syncFromInput };
  }
  setupMatrixGroup('unzipper', ['dir_chmod', 'file_chmod']);
  setupMatrixGroup('fixer', ['fix_dir_chmod', 'fix_file_chmod']);

  // Live CHMOD Inspector on Directory Selection
  const chmodSelect = document.getElementById('chmodpath');
  const currentDirPermEl = document.getElementById('currentDirPerm');
  const currentFilePermWrap = document.getElementById('currentFilePermWrap');
  function inspectChmod(path) {
    if (!currentDirPermEl) return;
    currentDirPermEl.textContent = '...';
    currentFilePermWrap.innerHTML = '';
    fetch('?get_chmod=1&path=' + encodeURIComponent(path))
      .then(r => r.json())
      .then(d => {
        if (d && d.ok) {
          currentDirPermEl.textContent = d.dir_octal + ' (' + d.dir_symbolic + ')';
          const dirInput = document.getElementById('fix_dir_chmod');
          const fileInput = document.getElementById('fix_file_chmod');
          if (dirInput && /^[0-7]{3}$/.test(d.dir_octal)) dirInput.value = d.dir_octal;
          if (d.file_octal && /^[0-7]{3}$/.test(d.file_octal)) {
            if (fileInput) fileInput.value = d.file_octal;
            currentFilePermWrap.innerHTML = '&bull; ' + escapeHtml(<?php echo json_encode(__('sample_file_label')); ?>) + ' (' + escapeHtml(d.sample_file) + '): <code>' + escapeHtml(d.file_octal) + '</code>';
          }
          if (matrixControllers.fixer) matrixControllers.fixer.syncFromInput();
        } else {
          currentDirPermEl.textContent = '—';
        }
      }).catch(() => { currentDirPermEl.textContent = '—'; });
  }
  if (chmodSelect) {
    chmodSelect.addEventListener('change', () => inspectChmod(chmodSelect.value));
    inspectChmod(chmodSelect.value);
  }

  // Countdown timer
  (function() {
    let timeLeft = <?php echo (int)$time_left; ?>;
    const el = document.getElementById('countdown-timer');
    if (!el || timeLeft <= 0) return;
    function tick() {
      if (timeLeft <= 0) {
        el.textContent = <?php echo json_encode(__('timer_destroying')); ?>;
        location.reload();
        return;
      }
      const h = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
      const m = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
      const s = String(timeLeft % 60).padStart(2, '0');
      el.textContent = h + ':' + m + ':' + s;
      timeLeft--;
    }
    tick();
    setInterval(tick, 1000);
  })();

  // Unified Progress + Result Modal
  let progressTimer = null;
  const opModal = document.getElementById('operationModal');
  const opModalBox = document.getElementById('operationModalBox');
  const opModalIcon = document.getElementById('opModalIcon');
  const opModalTitle = document.getElementById('opModalTitle');
  const opModalMessage = document.getElementById('opModalMessage');
  const opProgressWrap = document.getElementById('opProgressWrap');
  const opProgressBar = document.getElementById('opProgressBar');
  const opProgressCounter = document.getElementById('opProgressCounter');
  const opProgressPercent = document.getElementById('opProgressPercent');
  const opDetailsList = document.getElementById('opDetailsList');
  const opModalFooter = document.getElementById('opModalFooter');
  const opModalOkBtn = document.getElementById('opModalOkBtn');

  function showProgressState(label) {
    opModalBox.style.borderColor = 'rgba(99,102,241,0.45)';
    opModalIcon.style.background = 'rgba(56,189,248,0.12)';
    opModalIcon.style.borderColor = 'rgba(56,189,248,0.35)';
    opModalIcon.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
    opModalTitle.style.color = '#fff';
    opModalTitle.textContent = <?php echo json_encode(__('executing_operation')); ?>;
    opModalMessage.textContent = label;
    opProgressBar.style.width = '0%';
    opProgressCounter.textContent = '0 / 0';
    opProgressPercent.textContent = '0%';
    opProgressWrap.style.display = 'block';
    opDetailsList.style.display = 'none';
    opModalFooter.style.display = 'none';
    opModal.style.display = 'flex';
  }

  function showResultState(res, reloadOnOk) {
    const isOk = res.status === 'success';
    opModalBox.style.borderColor = isOk ? 'rgba(52,211,153,0.45)' : 'rgba(255,69,58,0.5)';
    opModalIcon.style.background = isOk ? 'rgba(52,211,153,0.14)' : 'rgba(255,69,58,0.14)';
    opModalIcon.style.borderColor = isOk ? 'rgba(52,211,153,0.4)' : 'rgba(255,69,58,0.4)';
    opModalIcon.innerHTML = isOk
      ? '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
      : '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff453a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    opModalTitle.style.color = isOk ? '#34d399' : '#ff453a';
    opModalTitle.textContent = res.title || (isOk ? <?php echo json_encode(__('op_success')); ?> : <?php echo json_encode(__('op_error')); ?>);
    opModalMessage.textContent = res.message || '';
    opProgressWrap.style.display = 'none';

    const rows = Array.isArray(res.details) ? res.details.slice() : [];
    if (res.time !== undefined && res.time !== null) {
      rows.push({ label: execTimeLabel.replace(/:\\s*$/, ''), value: res.time + ' s' });
    }
    if (rows.length > 0) {
      opDetailsList.innerHTML = rows.map(r =>
        '<div class="modal-detail-row"><span class="modal-detail-label">' + escapeHtml(r.label) + '</span><span class="modal-detail-val">' + escapeHtml(r.value) + '</span></div>'
      ).join('');
      opDetailsList.style.display = 'block';
    } else {
      opDetailsList.style.display = 'none';
    }

    opModalFooter.style.display = 'block';
    opModalOkBtn.onclick = () => {
      opModal.style.display = 'none';
      if (reloadOnOk) location.reload();
    };
    opModal.style.display = 'flex';
  }

  function startPolling(taskId) {
    if (progressTimer) clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      fetch('?get_progress=1&task_id=' + encodeURIComponent(taskId))
        .then(r => r.json())
        .then(d => {
          if (d && d.total > 0) {
            const p = Math.min(100, d.percent || 0);
            opProgressBar.style.width = p + '%';
            opProgressPercent.textContent = p + '%';
            opProgressCounter.textContent = d.unit === 'bytes'
              ? (formatBytesJs(d.current) + ' / ' + formatBytesJs(d.total))
              : (d.current + ' / ' + d.total);
          }
        }).catch(() => {});
    }, 350);
  }

  function stopPolling() {
    if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
  }

  if (initialFlash) {
    showResultState({
      status: initialFlash.type,
      message: initialFlash.message,
      details: initialFlash.details || [],
      time: initialFlash.time
    }, false);
  }

  // CMS URL check
  const appSelect = document.getElementById('app_key');
  const appStatus = document.getElementById('app_url_status_text');
  if (appSelect && appStatus) {
    appSelect.addEventListener('change', () => {
      const app = installerApps[appSelect.value];
      if (!app) { appStatus.style.display = 'none'; return; }
      appStatus.style.display = 'block';
      appStatus.style.color = 'var(--text-muted)';
      appStatus.textContent = <?php echo json_encode(__('checking_package')); ?>;
      fetch('?check_url=1&url=' + encodeURIComponent(app.url))
        .then(r => r.json())
        .then(d => {
          appStatus.textContent = d && d.exists ? <?php echo json_encode(__('package_ok')); ?> : <?php echo json_encode(__('package_error')); ?>;
          appStatus.style.color = d && d.exists ? '#34d399' : '#FF453A';
        })
        .catch(() => {
          appStatus.textContent = <?php echo json_encode(__('package_conn_error')); ?>;
          appStatus.style.color = '#FF453A';
        });
    });
  }

  const mainForm = document.getElementById('mainToolsForm');
  function runAjax(actionName, label) {
    const taskId = 'task_' + Math.random().toString(36).substring(2, 10);
    showProgressState(label);
    startPolling(taskId);
    const fd = new FormData(mainForm);
    fd.set('ajax', '1');
    fd.set('task_id', taskId);
    fd.set(actionName, '1');
    fetch(window.location.href, { method: 'POST', body: fd })
      .then(res => res.json())
      .then(data => {
        stopPolling();
        opProgressBar.style.width = '100%';
        opProgressPercent.textContent = '100%';
        showResultState(data, true);
      })
      .catch(err => {
        stopPolling();
        showResultState({ status: 'error', message: String(err) }, false);
      });
  }

  if (mainForm) {
    const btnDl = document.getElementById('btn_run_download');
    if (btnDl) btnDl.addEventListener('click', () => {
      if (!document.getElementById('download_url').value.trim()) {
        showResultState({ status: 'error', message: <?php echo json_encode(__('enter_url_alert')); ?> }, false);
        return;
      }
      runAjax('dodownload', <?php echo json_encode(__('downloading_from_url')); ?>);
    });

    const btnInst = document.getElementById('btn_run_install');
    if (btnInst) btnInst.addEventListener('click', () => {
      if (!appSelect || !appSelect.value) {
        showResultState({ status: 'error', message: <?php echo json_encode(__('select_app_alert')); ?> }, false);
        return;
      }
      runAjax('doinstall', <?php echo json_encode(__('launching_installer')); ?>);
    });

    let clickedSubmitter = null;
    mainForm.querySelectorAll('input[type="submit"]').forEach(b => b.addEventListener('click', () => { clickedSubmitter = b.name; }));
    mainForm.addEventListener('submit', e => {
      const name = e.submitter ? e.submitter.name : clickedSubmitter;
      if (name === 'dounzip' || name === 'dozip' || name === 'dochmod') {
        e.preventDefault();
        const labels = {
          dounzip: <?php echo json_encode(__('extracting_archive_status')); ?>,
          dozip: <?php echo json_encode(__('compressing_dir_status_short')); ?>,
          dochmod: <?php echo json_encode(__('card_chmod_title')); ?> + '...'
        };
        runAjax(name, labels[name]);
      }
    });
  }

  function showDeleteConfirmModal() {
    const checked = document.querySelectorAll('.delete-checkbox:checked');
    if (!checked.length) {
      showResultState({ status: 'error', message: <?php echo json_encode(__('no_delete_target')); ?> }, false);
      return;
    }
    let html = '<ul style="margin:0; padding-left:18px; font-size:13px; color:#fff;">';
    checked.forEach(c => { html += '<li>' + escapeHtml(c.value) + '</li>'; });
    html += '</ul>';
    document.getElementById('deleteModalList').innerHTML = html;
    document.getElementById('deleteConfirmModal').style.display = 'flex';
  }
  function closeDeleteModal() { document.getElementById('deleteConfirmModal').style.display = 'none'; }
  function confirmDeleteAction() {
    closeDeleteModal();
    runAjax('dodelete', <?php echo json_encode(__('card_delete_title')); ?> + '...');
  }
  function showSelfDestructModal() { document.getElementById('selfDestructConfirmModal').style.display = 'flex'; }
  function closeSelfDestructModal() { document.getElementById('selfDestructConfirmModal').style.display = 'none'; }
  function confirmSelfDestructAction() {
    const inp = document.createElement('input');
    inp.type = 'hidden'; inp.name = 'self_destruct'; inp.value = '1';
    mainForm.appendChild(inp);
    mainForm.submit();
  }
</script>
</body>
</html>`;
  }

  global.generateMegaUnzipperPhp = generateMegaUnzipperPhp;
})(window);
