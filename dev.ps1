<#
.SYNOPSIS
  Jalankan backend + web-admin + mobile (Flutter) sekaligus dengan satu command.

.DESCRIPTION
  - Mendeteksi IPv4 LAN aktif (adapter yang punya default gateway).
  - Menjalankan backend (port 5000) dan web-admin (port 3000).
  - Menjalankan Flutter di device fisik dengan --dart-define=API_URL otomatis
    diisi http://<ipv4>:5000/api/v1 sehingga HP bisa terhubung ke backend
    tanpa perlu mengedit api_constants.dart setiap kali.

.PARAMETER Ip
  Override IPv4 secara manual jika auto-deteksi salah. Contoh: -Ip 192.168.1.10

.PARAMETER Only
  Pilih apa saja yang dijalankan: backend, web, mobile (boleh lebih dari satu).
  Contoh: -Only backend,mobile

.PARAMETER Device
  ID device Flutter (opsional). Contoh: -Device <device-id>

.EXAMPLE
  .\dev.ps1
  .\dev.ps1 -Ip 192.168.1.10
  .\dev.ps1 -Only backend,web
#>
param(
  [string]$Ip,
  [string[]]$Only = @('backend', 'web', 'mobile'),
  [string]$Device
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backendPort = 5000

function Get-LanIPv4 {
  # Ambil IPv4 dari adapter aktif yang punya default gateway (koneksi LAN/WiFi sebenarnya),
  # abaikan loopback, APIPA (169.254.x), dan adapter virtual.
  $cfg = Get-NetIPConfiguration |
    Where-Object { $_.IPv4DefaultGateway -ne $null -and $_.NetAdapter.Status -eq 'Up' } |
    Sort-Object -Property @{ Expression = { $_.NetAdapter.InterfaceMetric } }
  foreach ($c in $cfg) {
    $addr = $c.IPv4Address.IPAddress | Where-Object { $_ -notmatch '^169\.254\.' } | Select-Object -First 1
    if ($addr) { return $addr }
  }
  return $null
}

# --- Resolusi IPv4 ---
if (-not $Ip) { $Ip = Get-LanIPv4 }
if (-not $Ip) {
  Write-Host "Gagal mendeteksi IPv4 LAN otomatis. Jalankan ulang dengan -Ip <alamat>." -ForegroundColor Red
  exit 1
}
$apiUrl = "http://${Ip}:${backendPort}/api/v1"

Write-Host ""
Write-Host "  IPv4 terdeteksi : $Ip"        -ForegroundColor Cyan
Write-Host "  API_URL mobile  : $apiUrl"     -ForegroundColor Cyan
Write-Host "  Menjalankan     : $($Only -join ', ')" -ForegroundColor Cyan
Write-Host ""

# Buka tiap service di window PowerShell terpisah supaya output & input (hot reload Flutter) tidak tercampur.
function Start-DevWindow([string]$title, [string]$workdir, [string]$cmd) {
  $inner = "`$host.UI.RawUI.WindowTitle = '$title'; Set-Location '$workdir'; $cmd"
  Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoExit', '-Command', $inner) | Out-Null
  Write-Host "  -> $title dijalankan" -ForegroundColor Green
}

if ($Only -contains 'backend') {
  Start-DevWindow 'kosanku-backend' (Join-Path $root 'apps\backend') 'npm run dev'
}
if ($Only -contains 'web') {
  Start-DevWindow 'kosanku-web-admin' (Join-Path $root 'apps\web-admin') 'npm run dev'
}
if ($Only -contains 'mobile') {
  $deviceArg = if ($Device) { "-d $Device " } else { '' }
  $flutterCmd = "flutter run $deviceArg--dart-define=API_URL=$apiUrl"
  Start-DevWindow 'kosanku-mobile' (Join-Path $root 'apps\mobile') $flutterCmd
}

Write-Host ""
Write-Host "Semua service dijalankan di window terpisah." -ForegroundColor Yellow
Write-Host "Pastikan HP & komputer berada di jaringan WiFi yang sama." -ForegroundColor Yellow
