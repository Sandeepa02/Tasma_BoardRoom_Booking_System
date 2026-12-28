# Install the Boardroom Booking System as a Windows service with NSSM.
#
# Run PowerShell as Administrator from the project folder:
#
#   .\deploy\install-service.ps1 -ProjectPath "G:\Projects\Board-Room-Booking-System"
#
# NSSM (the Non-Sucking Service Manager) must be downloaded separately:
# https://nssm.cc/download - extract nssm.exe (64-bit) to C:\Tools\nssm\nssm.exe.

[CmdletBinding()]
param(
    [string]$ProjectPath = "G:\Projects\Board-Room-Booking-System",
    [string]$NssmPath = "C:\Tools\nssm\nssm.exe",
    [string]$NodePath = "C:\Program Files\nodejs\node.exe",
    [string]$ServiceName = "TasmaBoardRoom",
    [string]$DisplayName = "TASMA Boardroom Booking",
    [string]$ListenHost = "0.0.0.0",
    [int]$Port = 5000,
    [string]$ServiceAccount = "",
    [switch]$Force,
    [switch]$OpenFirewall
)

$ErrorActionPreference = "Stop"

function Assert-Administrator {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw "Run this script from an elevated PowerShell window."
    }
}

Assert-Administrator

$ProjectPath = (Resolve-Path $ProjectPath).Path
$serverScript = Join-Path $ProjectPath "backend\server.js"
$envFile = Join-Path $ProjectPath ".env"
$modules = Join-Path $ProjectPath "node_modules"
$logs = Join-Path $ProjectPath "logs"

foreach ($required in @($NodePath, $serverScript, $envFile, $NssmPath)) {
    if (-not (Test-Path $required)) {
        throw "Required file not found: $required"
    }
}

if (-not (Test-Path $modules)) {
    throw "node_modules not found. Run 'npm ci --omit=dev' in $ProjectPath first."
}

New-Item -ItemType Directory -Force -Path $logs | Out-Null

$existing = & $NssmPath status $ServiceName 2>$null
if ($LASTEXITCODE -eq 0) {
    if (-not $Force) {
        throw "Service '$ServiceName' already exists. Re-run with -Force to reinstall it."
    }
    & $NssmPath stop $ServiceName | Out-Null
    Start-Sleep -Seconds 2
    & $NssmPath remove $ServiceName confirm | Out-Null
}

& $NssmPath install $ServiceName $NodePath "`"$serverScript`""
& $NssmPath set $ServiceName AppDirectory $ProjectPath
& $NssmPath set $ServiceName DisplayName $DisplayName
& $NssmPath set $ServiceName Description "TASMA Boardroom Booking - reservations, approvals and email notifications."
& $NssmPath set $ServiceName Start SERVICE_AUTO_START
& $NssmPath set $ServiceName AppStdout (Join-Path $logs "service-out.log")
& $NssmPath set $ServiceName AppStderr (Join-Path $logs "service-err.log")
& $NssmPath set $ServiceName AppRotateFiles 1
& $NssmPath set $ServiceName AppRotateOnline 1
& $NssmPath set $ServiceName AppRotateBytes 10485760
& $NssmPath set $ServiceName AppExit Default Restart
& $NssmPath set $ServiceName AppRestartDelay 5000
& $NssmPath set $ServiceName AppThrottle 1500
& $NssmPath set $ServiceName AppEnvironmentExtra `
    "NODE_ENV=production" `
    "HOST=$ListenHost" `
    "PORT=$Port"

if ($ServiceAccount) {
    $credential = Get-Credential -UserName $ServiceAccount -Message "Password for $ServiceAccount"
    $plain = $credential.GetNetworkCredential().Password
    & $NssmPath set $ServiceName ObjectName $ServiceAccount $plain
    $plain = $null
}

if ($OpenFirewall -and $ListenHost -eq "0.0.0.0") {
    & (Join-Path $ProjectPath "deploy\open-wan-firewall.ps1") -Port $Port `
        -RuleName "$DisplayName (TCP $Port)"
}

& $NssmPath start $ServiceName | Out-Null
Start-Sleep -Seconds 2
& $NssmPath status $ServiceName

Write-Host ""
Write-Host "Service installed: $ServiceName" -ForegroundColor Green
Write-Host "Health check:      http://127.0.0.1`:$Port/api/health"
Write-Host "Service logs:      $logs\service-out.log, $logs\service-err.log"
