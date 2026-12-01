$ErrorActionPreference = 'Stop'
$RepoRaw = 'https://raw.githubusercontent.com/NanaKwame7225/nana-kwame-personal_assistant/main/local-engine'
$HomeDir = Join-Path $env:LOCALAPPDATA 'NanaCore\engine'
New-Item -ItemType Directory -Force -Path $HomeDir | Out-Null

function Test-Port($Port) {
  try { $c = [System.Net.Sockets.TcpClient]::new(); $a = $c.BeginConnect('127.0.0.1', $Port, $null, $null); $ok = $a.AsyncWaitHandle.WaitOne(700); if ($ok -and $c.Connected) { $c.EndConnect($a); $c.Close(); return $true }; $c.Close() } catch {}
  return $false
}

$ramGB = [math]::Floor((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
$gpuGB = 0
try {
  $line = (& nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits 2>$null | Select-Object -First 1)
  if ($line) { $gpuGB = [math]::Floor(([double]$line) / 1024) }
} catch {}

if ($gpuGB -ge 16 -or $ramGB -ge 32) { $model = 'qwen2.5:14b' }
elseif ($gpuGB -ge 8 -or $ramGB -ge 16) { $model = 'qwen2.5:7b' }
elseif ($ramGB -ge 8) { $model = 'qwen2.5:3b' }
else { $model = 'qwen2.5:1.5b' }

Write-Host "Detected RAM: $ramGB GB; NVIDIA VRAM: $gpuGB GB; selected model: $model" -ForegroundColor Cyan

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
  throw 'Windows Package Manager (winget) is required. Install or update App Installer, then rerun this script.'
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host 'Installing Node.js LTS...'
  winget install --id OpenJS.NodeJS.LTS --exact --silent --accept-package-agreements --accept-source-agreements
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
  Write-Host 'Installing Ollama...'
  winget install --id Ollama.Ollama --exact --silent --accept-package-agreements --accept-source-agreements
  $env:Path += ';' + (Join-Path $env:LOCALAPPDATA 'Programs\Ollama')
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
  $ollamaExe = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
  if (Test-Path $ollamaExe) { Set-Alias ollama $ollamaExe }
}
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) { throw 'Ollama installation did not complete. Rerun after signing out and back in.' }

if (-not (Test-Port 11434)) {
  Start-Process -FilePath 'ollama' -ArgumentList 'serve' -WindowStyle Hidden
  $deadline = (Get-Date).AddSeconds(45)
  while (-not (Test-Port 11434) -and (Get-Date) -lt $deadline) { Start-Sleep -Seconds 2 }
}
if (-not (Test-Port 11434)) { throw 'Ollama did not start on port 11434.' }

Write-Host "Downloading local model $model (this may take several minutes)..."
& ollama pull $model
if ($LASTEXITCODE -ne 0) { throw "Ollama failed to download $model." }

Invoke-WebRequest -Uri "$RepoRaw/server.js" -OutFile (Join-Path $HomeDir 'server.js')
Set-Content -Path (Join-Path $HomeDir 'model.txt') -Value $model -Encoding ASCII
$startScript = Join-Path $HomeDir 'start-engine.ps1'
$start = @'
$ErrorActionPreference = 'Stop'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$model = (Get-Content (Join-Path $dir 'model.txt') -Raw).Trim()
$env:NANACORE_MODEL = $model
$env:NANACORE_PORT = '3210'
Set-Location $dir
while ($true) {
  & node (Join-Path $dir 'server.js') *>> (Join-Path $dir 'engine.log')
  Start-Sleep -Seconds 5
}
'@
Set-Content -Path $startScript -Value $start -Encoding UTF8

$taskCommand = 'powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $startScript + '"'
schtasks /Create /SC ONLOGON /TN 'NanaCoreLocalEngine' /TR $taskCommand /F | Out-Null
if (-not (Test-Port 3210)) {
  Start-Process powershell.exe -ArgumentList @('-NoProfile','-WindowStyle','Hidden','-ExecutionPolicy','Bypass','-File',$startScript) -WindowStyle Hidden
  Start-Sleep -Seconds 3
}

try {
  $health = Invoke-RestMethod 'http://127.0.0.1:3210/health' -TimeoutSec 5
  if (-not $health.ok) { throw 'Local bridge is running but the model is not ready.' }
  Write-Host "NanaCore local AI is READY. Model: $($health.selectedModel)" -ForegroundColor Green
} catch {
  Write-Host 'NanaCore bridge installation completed; it may take a few seconds to become ready.' -ForegroundColor Yellow
}
Write-Host "Installed at: $HomeDir"
