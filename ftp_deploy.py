#!/usr/bin/env python3
import argparse
import ftplib
import os
import re
import sys
import urllib.request
from datetime import datetime
from io import BytesIO

MONTHS = {
    'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6,
    'Jul': 7, 'Aug': 8, 'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12,
}

PATTERN = re.compile(r'build_v_(\d{2})-(\w{3})_(\d{2})h_(\d{2})m_(\d{2})s_(\w{2})')


def parse_timestamp(filename):
    m = PATTERN.match(filename)
    if not m:
        return None
    day, mon, hh, mm, ss, ampm = m.groups()
    hh = int(hh)
    if ampm.upper() == 'PM' and hh != 12:
        hh += 12
    elif ampm.upper() == 'AM' and hh == 12:
        hh = 0
    return datetime(2026, MONTHS[mon], int(day), hh, int(mm), int(ss))


def purge_script_content():
    return '''<?php
$core = __DIR__ . '/../core';
if (is_dir($core)) {
    $it = new RecursiveDirectoryIterator($core, RecursiveDirectoryIterator::SKIP_DOTS);
    $files = new RecursiveIteratorIterator($it, RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($files as $file) {
        if ($file->isDir()) @rmdir($file->getRealPath()); else @unlink($file->getRealPath());
    }
    @rmdir($core);
}

$self = basename(__FILE__);
$it = new FilesystemIterator(__DIR__);
foreach ($it as $file) {
    if ($file->getFilename() === $self) continue;
    if ($file->isDir()) {
        $di = new RecursiveDirectoryIterator($file->getRealPath(), RecursiveDirectoryIterator::SKIP_DOTS);
        $fi = new RecursiveIteratorIterator($di, RecursiveIteratorIterator::CHILD_FIRST);
        foreach ($fi as $f) {
            if ($f->isDir()) @rmdir($f->getRealPath()); else @unlink($f->getRealPath());
        }
        @rmdir($file->getRealPath());
    } else {
        @unlink($file->getRealPath());
    }
}
echo "OK";
'''


def install_body():
    return '''<?php
$files = glob('build_v_*.zip');
if (empty($files)) die("No build zip found");
$zipfile = $files[0];

$zip = new ZipArchive;
if ($zip->open($zipfile) !== TRUE) die("Cannot open zip");
$zip->extractTo(__DIR__);
$zip->close();

function merge($src, $dst) {
    $it = new FilesystemIterator($src);
    foreach ($it as $file) {
        $target = $dst . '/' . $file->getFilename();
        if ($file->isDir()) {
            if (!is_dir($target)) mkdir($target, 0755, true);
            merge($file->getRealPath(), $target);
        } else {
            if (file_exists($target)) @unlink($target);
            rename($file->getRealPath(), $target);
        }
    }
}

$root = dirname(__DIR__);

if (is_dir(__DIR__ . '/core')) {
    rename(__DIR__ . '/core', $root . '/core');
}

if (is_dir(__DIR__ . '/public_html')) {
    merge(__DIR__ . '/public_html', __DIR__);
    $di = new RecursiveDirectoryIterator(__DIR__ . '/public_html', RecursiveDirectoryIterator::SKIP_DOTS);
    $fi = new RecursiveIteratorIterator($di, RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($fi as $f) {
        if ($f->isDir()) @rmdir($f->getRealPath()); else @unlink($f->getRealPath());
    }
    @rmdir(__DIR__ . '/public_html');
}

@unlink(__DIR__ . '/' . $zipfile);
@unlink(__DIR__ . '/purge_script.php');
@unlink(__FILE__);
echo "OK";
'''


def unzipper_content():
    return '''<?php
/**
 * The Unzipper extracts .zip or .rar archives and .gz files on webservers.
 * It's handy if you do not have shell access. E.g. if you want to upload a lot
 * of files (php framework or image collection) as an archive to save time.
 * As of version 0.1.0 it also supports creating archives.
 *
 * @author  Andreas Tasch, at[tec], attec.at
 * @license GNU GPL v3
 * @package attec.toolbox
 * @version 0.1.1
 */
define('VERSION', '0.1.1');

$timestart = microtime(TRUE);
$GLOBALS['status'] = array();

$unzipper = new Unzipper;
if (isset($_POST['dounzip'])) {
  $archive = isset($_POST['zipfile']) ? strip_tags($_POST['zipfile']) : '';
  $destination = isset($_POST['extpath']) ? strip_tags($_POST['extpath']) : '';
  $unzipper->prepareExtraction($archive, $destination);
}

if (isset($_POST['dozip'])) {
  $zippath = !empty($_POST['zippath']) ? strip_tags($_POST['zippath']) : '.';
  $zipfile = 'zipper-' . date("Y-m-d--H-i") . '.zip';
  Zipper::zipDir($zippath, $zipfile);
}

$timeend = microtime(TRUE);
$time = round($timeend - $timestart, 4);

class Unzipper {
  public $localdir = '.';
  public $zipfiles = array();

  public function __construct() {
    if ($dh = opendir($this->localdir)) {
      while (($file = readdir($dh)) !== FALSE) {
        if (pathinfo($file, PATHINFO_EXTENSION) === 'zip'
          || pathinfo($file, PATHINFO_EXTENSION) === 'gz'
          || pathinfo($file, PATHINFO_EXTENSION) === 'rar'
        ) {
          $this->zipfiles[] = $file;
        }
      }
      closedir($dh);

      if (!empty($this->zipfiles)) {
        $GLOBALS['status'] = array('info' => '.zip or .gz or .rar files found, ready for extraction');
      }
      else {
        $GLOBALS['status'] = array('info' => 'No .zip or .gz or rar files found. So only zipping functionality available.');
      }
    }
  }

  public function prepareExtraction($archive, $destination = '') {
    if (empty($destination)) {
      $extpath = $this->localdir;
    }
    else {
      $extpath = $this->localdir . '/' . $destination;
      if (!is_dir($extpath)) {
        mkdir($extpath);
      }
    }
    if (in_array($archive, $this->zipfiles)) {
      self::extract($archive, $extpath);
    }
  }

  public static function extract($archive, $destination) {
    $ext = pathinfo($archive, PATHINFO_EXTENSION);
    switch ($ext) {
      case 'zip':
        self::extractZipArchive($archive, $destination);
        break;
      case 'gz':
        self::extractGzipFile($archive, $destination);
        break;
      case 'rar':
        self::extractRarArchive($archive, $destination);
        break;
    }
  }

  public static function extractZipArchive($archive, $destination) {
    if (!class_exists('ZipArchive')) {
      $GLOBALS['status'] = array('error' => 'Error: Your PHP version does not support unzip functionality.');
      return;
    }

    $zip = new ZipArchive;

    if ($zip->open($archive) === TRUE) {
      if (is_writeable($destination . '/')) {
        $zip->extractTo($destination);
        $zip->close();
        $GLOBALS['status'] = array('success' => 'Files unzipped successfully');
      }
      else {
        $GLOBALS['status'] = array('error' => 'Error: Directory not writeable by webserver.');
      }
    }
    else {
      $GLOBALS['status'] = array('error' => 'Error: Cannot read .zip archive.');
    }
  }

  public static function extractGzipFile($archive, $destination) {
    if (!function_exists('gzopen')) {
      $GLOBALS['status'] = array('error' => 'Error: Your PHP has no zlib support enabled.');
      return;
    }

    $filename = pathinfo($archive, PATHINFO_FILENAME);
    $gzipped = gzopen($archive, "rb");
    $file = fopen($destination . '/' . $filename, "w");

    while ($string = gzread($gzipped, 4096)) {
      fwrite($file, $string, strlen($string));
    }
    gzclose($gzipped);
    fclose($file);

    if (file_exists($destination . '/' . $filename)) {
      $GLOBALS['status'] = array('success' => 'File unzipped successfully.');

      if (pathinfo($destination . '/' . $filename, PATHINFO_EXTENSION) == 'tar') {
        $phar = new PharData($destination . '/' . $filename);
        if ($phar->extractTo($destination)) {
          $GLOBALS['status'] = array('success' => 'Extracted tar.gz archive successfully.');
          unlink($destination . '/' . $filename);
        }
      }
    }
    else {
      $GLOBALS['status'] = array('error' => 'Error unzipping file.');
    }
  }

  public static function extractRarArchive($archive, $destination) {
    if (!class_exists('RarArchive')) {
      $GLOBALS['status'] = array('error' => 'Error: Your PHP version does not support .rar archive functionality. <a class="info" href="http://php.net/manual/en/rar.installation.php" target="_blank">How to install RarArchive</a>');
      return;
    }
    if ($rar = RarArchive::open($archive)) {
      if (is_writeable($destination . '/')) {
        $entries = $rar->getEntries();
        foreach ($entries as $entry) {
          $entry->extract($destination);
        }
        $rar->close();
        $GLOBALS['status'] = array('success' => 'Files extracted successfully.');
      }
      else {
        $GLOBALS['status'] = array('error' => 'Error: Directory not writeable by webserver.');
      }
    }
    else {
      $GLOBALS['status'] = array('error' => 'Error: Cannot read .rar archive.');
    }
  }
}

class Zipper {
  private static function folderToZip($folder, &$zipFile, $exclusiveLength) {
    $handle = opendir($folder);

    while (FALSE !== $f = readdir($handle)) {
      if ($f != '.' && $f != '..' && $f != basename(__FILE__)) {
        $filePath = "$folder/$f";
        $localPath = substr($filePath, $exclusiveLength);

        if (is_file($filePath)) {
          $zipFile->addFile($filePath, $localPath);
        }
        elseif (is_dir($filePath)) {
          $zipFile->addEmptyDir($localPath);
          self::folderToZip($filePath, $zipFile, $exclusiveLength);
        }
      }
    }
    closedir($handle);
  }

  public static function zipDir($sourcePath, $outZipPath) {
    $pathInfo = pathinfo($sourcePath);
    $parentPath = $pathInfo['dirname'];
    $dirName = $pathInfo['basename'];

    $z = new ZipArchive();
    $z->open($outZipPath, ZipArchive::CREATE);
    $z->addEmptyDir($dirName);
    if ($sourcePath == $dirName) {
      self::folderToZip($sourcePath, $z, 0);
    }
    else {
      self::folderToZip($sourcePath, $z, strlen("$parentPath/"));
    }
    $z->close();

    $GLOBALS['status'] = array('success' => 'Successfully created archive ' . $outZipPath);
  }
}
?>

<!DOCTYPE html>
<html>
<head>
  <title>File Unzipper + Zipper</title>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <style type="text/css">
    body {
      font-family: Arial, sans-serif;
      line-height: 150%;
    }
    label {
      display: block;
      margin-top: 20px;
    }
    fieldset {
      border: 0;
      background-color: #EEE;
      margin: 10px 0 10px 0;
    }
    .select {
      padding: 5px;
      font-size: 110%;
    }
    .status {
      margin: 0;
      margin-bottom: 20px;
      padding: 10px;
      font-size: 80%;
      background: #EEE;
      border: 1px dotted #DDD;
    }
    .status--ERROR {
      background-color: red;
      color: white;
      font-size: 120%;
    }
    .status--SUCCESS {
      background-color: green;
      font-weight: bold;
      color: white;
      font-size: 120%
    }
    .small {
      font-size: 0.7rem;
      font-weight: normal;
    }
    .version {
      font-size: 80%;
    }
    .form-field {
      border: 1px solid #AAA;
      padding: 8px;
      width: 280px;
    }
    .info {
      margin-top: 0;
      font-size: 80%;
      color: #777;
    }
    .submit {
      background-color: #378de5;
      border: 0;
      color: #ffffff;
      font-size: 15px;
      padding: 10px 24px;
      margin: 20px 0 20px 0;
      text-decoration: none;
    }
    .submit:hover {
      background-color: #2c6db2;
      cursor: pointer;
    }
  </style>
</head>
<body>
<p class="status status--<?php echo strtoupper(key($GLOBALS['status'])); ?>">
  Status: <?php echo reset($GLOBALS['status']); ?><br/>
  <span class="small">Processing Time: <?php echo $time; ?> seconds</span>
</p>
<form action="" method="POST">
  <fieldset>
    <h1>Archive Unzipper</h1>
    <label for="zipfile">Select .zip or .rar archive or .gz file you want to extract:</label>
    <select name="zipfile" size="1" class="select">
      <?php foreach ($unzipper->zipfiles as $zip) {
        echo "<option>$zip</option>";
      }
      ?>
    </select>
    <label for="extpath">Extraction path (optional):</label>
    <input type="text" name="extpath" class="form-field" />
    <p class="info">Enter extraction path without leading or trailing slashes (e.g. "mypath"). If left empty current directory will be used.</p>
    <input type="submit" name="dounzip" class="submit" value="Unzip Archive"/>
  </fieldset>

  <fieldset>
    <h1>Archive Zipper</h1>
    <label for="zippath">Path that should be zipped (optional):</label>
    <input type="text" name="zippath" class="form-field" />
    <p class="info">Enter path to be zipped without leading or trailing slashes (e.g. "zippath"). If left empty current directory will be used.</p>
    <input type="submit" name="dozip" class="submit" value="Zip Archive"/>
  </fieldset>
</form>
<p class="version">Unzipper version: <?php echo VERSION; ?></p>
</body>
</html>
'''


ACTIONS = [
    'upload-and-install',
    'upload-just-zip',
    'upload-zip-with-unzipper',
    'upload-install-script',
    'upload-unzipper-script',
    'upload-purge-script',
]

C = None


def init_colors():
    global C
    if C is not None:
        return
    if os.isatty(sys.stdout.fileno()):
        C = {
            'c': '\033[1;36m',   # cyan bold
            'y': '\033[1;33m',   # yellow bold
            'g': '\033[1;32m',   # green bold
            'w': '\033[0;37m',   # white
            'd': '\033[2;37m',   # dim white
            'm': '\033[1;35m',   # magenta bold
            'r': '\033[0m',      # reset
            'b': '\033[1;30m',   # bright black (gray)
        }
    else:
        C = {k: '' for k in 'cywgdmrb'}


def pcol(text, style='w'):
    print(f'{C[style]}{text}{C["r"]}')


def print_help(prog):
    init_colors()
    a = C
    p = os.path.basename(prog)

    print(f'''
  {a["c"]}\u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510{a["r"]}
  {a["c"]}\u2502  {a["y"]}FTP Deploy{a["r"]}  {a["d"]}\u2014 Deploy ApplyMate builds to Hostinger via FTP.{a["r"]}  {a["c"]}\u2502{a["r"]}
  {a["c"]}\u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518{a["r"]}

  {a["y"]}\u25b6 Usage{a["r"]}
      {p} [{a["g"]}action{a["r"]}]

  {a["y"]}\u25b6 Actions{a["r"]}

      {a["g"]}upload-and-install{a["r"]}         Purge server, upload build + install.php,
                                then trigger auto-install (full deploy).

      {a["g"]}upload-just-zip{a["r"]}            Upload the selected build zip to
                                public_html.

      {a["g"]}upload-zip-with-unzipper{a["r"]}   Upload build zip + unzipper.php
                                for manual extraction via browser.

      {a["g"]}upload-install-script{a["r"]}      Upload install.php to public_html
                                only.

      {a["g"]}upload-unzipper-script{a["r"]}     Upload unzipper.php to public_html
                                only.

      {a["g"]}upload-purge-script{a["r"]}        Upload purge_script.php to
                                public_html and call it via HTTP to
                                clean old files.

  {a["y"]}\u25b6 Options{a["r"]}

      {a["c"]}-h, --help{a["r"]}            Show this help message and exit

  {a["y"]}\u25b6 Examples{a["r"]}

      {a["c"]}{p}{a["r"]}
        {a["d"]}\u2514 Default: full deploy (purge + install){a["r"]}

      {a["c"]}{p} upload-just-zip{a["r"]}
        {a["d"]}\u2514 Upload build zip only{a["r"]}

      {a["c"]}{p} upload-zip-with-unzipper{a["r"]}
        {a["d"]}\u2514 Upload zip + unzipper.php{a["r"]}

      {a["c"]}{p} upload-install-script{a["r"]}
        {a["d"]}\u2514 Upload install.php only{a["r"]}

      {a["c"]}{p} upload-unzipper-script{a["r"]}
        {a["d"]}\u2514 Upload unzipper.php only{a["r"]}

      {a["c"]}{p} upload-purge-script{a["r"]}
        {a["d"]}\u2514 Upload and run purge_script.php{a["r"]}

  {a["b"]}\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500{a["r"]}
''')
    sys.exit(0)


def main():
    init_colors()
    if '-h' in sys.argv or '--help' in sys.argv:
        print_help(sys.argv[0])

    parser = argparse.ArgumentParser(add_help=False)
    parser.add_argument('action', nargs='?', choices=ACTIONS, default='upload-and-install')
    args = parser.parse_args()
    action = args.action

    FOLDER = os.path.dirname(os.path.abspath(__file__))

    needs_zip = action in ('upload-and-install', 'upload-just-zip', 'upload-zip-with-unzipper')
    if needs_zip:
        files = [f for f in os.listdir(FOLDER) if f.startswith('build_v_') and f.endswith('.zip')]
        if not files:
            print("No build_v_*.zip files found.")
            sys.exit(1)

        files_with_ts = [(f, parse_timestamp(f)) for f in files]
        files_with_ts.sort(key=lambda x: x[1] or datetime.min)

        print("\nAvailable builds:")
        for i, (fname, _) in enumerate(files_with_ts, 1):
            print(f"  {i}. {fname}")
        print()

        latest = len(files_with_ts)
        choice = input(f"Enter number [Default: {latest} Latest]: ").strip()
        if not choice:
            choice = str(latest)
        try:
            idx = int(choice) - 1
            if idx < 0 or idx >= len(files_with_ts):
                raise ValueError
        except ValueError:
            print("Invalid selection.")
            sys.exit(1)

        selected = files_with_ts[idx][0]
        print(f"Selected: {selected}")
    else:
        selected = None

    # === FTP CONFIG — EDIT THESE ===
    FTP_HOST = "ftp.algounion.com"
    FTP_USER = "u851117644.generic"
    FTP_PASS = "Em^BK^Bu3+i"
    FTP_ROOT = "/"
    DOMAIN = FTP_HOST.replace("ftp.", "", 1) if FTP_HOST.startswith("ftp.") else FTP_HOST
    # ================================

    def upload_content(content, remote_name):
        buf = BytesIO(content.encode('utf-8'))
        ftp.storbinary(f'STOR {remote_name}', buf)
        print(f"  \u2713 {remote_name}")

    def upload_file(local_path, remote_name):
        with open(local_path, 'rb') as f:
            ftp.storbinary(f'STOR {remote_name}', f)
        print(f"  \u2713 {remote_name}")

    def trigger_url(path):
        url = f"https://{DOMAIN}/{path}"
        print(f"  Visiting {url} ...")
        try:
            resp = urllib.request.urlopen(url, timeout=60)
            body = resp.read().decode().strip()
            print(f"  Response: {body}")
            return body
        except Exception as e:
            print(f"  Warning: request failed ({e})")
            return None

    def ensure_public_html():
        try:
            listing = ftp.nlst()
        except ftplib.error_perm:
            listing = []
        if 'public_html' in listing:
            return True
        print("\nNo public_html found. Creating it ...")
        ftp.mkd('public_html')
        return False

    print("\nConnecting to FTP...")
    ftp = ftplib.FTP(FTP_HOST, FTP_USER, FTP_PASS)
    ftp.set_pasv(True)
    ftp.cwd(FTP_ROOT)
    print(f"Connected. Root: {FTP_ROOT}")

    if action == 'upload-and-install':
        had = ensure_public_html()
        if had:
            print("\nUploading purge_script.php ...")
            ftp.cwd('public_html')
            upload_content(purge_script_content(), 'purge_script.php')
            ftp.cwd(FTP_ROOT)
            trigger_url('purge_script.php')
        print(f"\nUploading {selected} to public_html ...")
        ftp.cwd('public_html')
        upload_file(os.path.join(FOLDER, selected), selected)
        print("Uploading install.php ...")
        upload_content(install_body(), 'install.php')
        ftp.quit()
        trigger_url('install.php')

    elif action == 'upload-just-zip':
        ensure_public_html()
        print(f"\nUploading {selected} to public_html ...")
        ftp.cwd('public_html')
        upload_file(os.path.join(FOLDER, selected), selected)
        ftp.quit()

    elif action == 'upload-zip-with-unzipper':
        ensure_public_html()
        print(f"\nUploading {selected} to public_html ...")
        ftp.cwd('public_html')
        upload_file(os.path.join(FOLDER, selected), selected)
        print("Uploading unzipper.php ...")
        upload_content(unzipper_content(), 'unzipper.php')
        ftp.quit()

    elif action == 'upload-install-script':
        ensure_public_html()
        print("\nUploading install.php ...")
        ftp.cwd('public_html')
        upload_content(install_body(), 'install.php')
        ftp.quit()

    elif action == 'upload-unzipper-script':
        ensure_public_html()
        print("\nUploading unzipper.php ...")
        ftp.cwd('public_html')
        upload_content(unzipper_content(), 'unzipper.php')
        ftp.quit()

    elif action == 'upload-purge-script':
        ensure_public_html()
        print("\nUploading purge_script.php ...")
        ftp.cwd('public_html')
        upload_content(purge_script_content(), 'purge_script.php')
        ftp.cwd(FTP_ROOT)
        ftp.quit()
        trigger_url('purge_script.php')

    print("\nDone!")


if __name__ == '__main__':
    main()
