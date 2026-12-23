# Hosting lokal untuk versi web (HTML) Sketch Sticky Notes.
# - Menjalankan web server kecil di http://127.0.0.1:8765 (kalau belum jalan)
# - Membuka catatan sebagai jendela aplikasi (Chrome/Edge mode --app, tanpa tab & address bar)
# Data catatan tersimpan di profil browser khusus: %LOCALAPPDATA%\SketchStickyNotes\browser-profile

$ErrorActionPreference = "Stop"

$webDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = Split-Path -Parent $webDir
$port    = 8765
$url     = "http://127.0.0.1:$port/web/index.html"

function Test-WebHost {
    try {
        $req = [System.Net.WebRequest]::Create("http://127.0.0.1:$port/")
        $req.Timeout = 800
        $req.Method = "HEAD"
        $resp = $req.GetResponse()
        $resp.Close()
        return $true
    } catch {
        return $false
    }
}

# 1) pastikan hosting lokal jalan
if (-not (Test-WebHost)) {
    $pythonw = $null
    try {
        $pythonw = (& py -3 -c "import sys, os; print(os.path.join(os.path.dirname(sys.executable), 'pythonw.exe'))" 2>$null).Trim()
    } catch { }
    if (-not $pythonw -or -not (Test-Path $pythonw)) {
        $cmd0 = Get-Command pythonw -ErrorAction SilentlyContinue
        if ($cmd0) { $pythonw = $cmd0.Source }
    }
    if (-not $pythonw) { throw "Python tidak ditemukan. Jalankan hosting dengan cara lain (mis. 'py -3 -m http.server $port' dari root repo)." }

    # Jalankan lewat WMI supaya proses tetap hidup walau jendela skrip ditutup
    $cmd = "`"$pythonw`" `"$webDir\serve.pyw`""
    Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd; CurrentDirectory = $rootDir } | Out-Null

    for ($i = 0; $i -lt 40; $i++) {
        Start-Sleep -Milliseconds 150
        if (Test-WebHost) { break }
    }
}

# 2) buka dalam mode aplikasi (tanpa tab browser)
$browser = $null
foreach ($p in @(
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
)) {
    if (Test-Path $p) { $browser = $p; break }
}

if ($browser) {
    $profileDir = Join-Path $env:LOCALAPPDATA "SketchStickyNotes\browser-profile"
    New-Item -ItemType Directory -Force -Path $profileDir | Out-Null
    Start-Process -FilePath $browser -ArgumentList @(
        "--app=$url",
        "--user-data-dir=`"$profileDir`"",
        "--window-size=1200,800",
        "--no-first-run",
        "--no-default-browser-check"
    )
} else {
    Start-Process $url
}
