#Requires -RunAsAdministrator
<#
.SYNOPSIS
    Open (or close) the Windows Firewall port for direct WAN/LAN access.

.DESCRIPTION
    Creates an inbound TCP rule for the Boardroom Booking server. This only
    covers Windows Firewall on the host. The router/firewall must still
    forward the public port to this machine, and direct HTTP is unencrypted.

.EXAMPLE
    .\deploy\open-wan-firewall.ps1 -Port 5000

.EXAMPLE
    .\deploy\open-wan-firewall.ps1 -Port 5000 -Remove
#>
param(
    [int]$Port = 5000,
    [string]$RuleName = "TASMA Boardroom Booking (TCP $Port)",
    [string]$RemoteAddress = "Any",
    [switch]$Remove
)

$ErrorActionPreference = "Stop"

if ($Remove) {
    $rule = Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
    if ($rule) {
        Remove-NetFirewallRule -DisplayName $RuleName
        Write-Host "Removed firewall rule: $RuleName" -ForegroundColor Yellow
    } else {
        Write-Host "Firewall rule not found: $RuleName" -ForegroundColor Yellow
    }
    exit 0
}

$rule = Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
if ($rule) {
    Set-NetFirewallRule -DisplayName $RuleName -Enabled True -Direction Inbound `
        -Action Allow -Profile Any
    $rule | Get-NetFirewallPortFilter | Set-NetFirewallPortFilter -Protocol TCP -LocalPort $Port
    $rule | Get-NetFirewallAddressFilter | Set-NetFirewallAddressFilter -RemoteAddress $RemoteAddress
    Write-Host "Updated firewall rule: $RuleName" -ForegroundColor Green
} else {
    New-NetFirewallRule -DisplayName $RuleName `
        -Description "Allow inbound TCP $Port for TASMA Boardroom Booking" `
        -Direction Inbound -Protocol TCP -LocalPort $Port -RemoteAddress $RemoteAddress `
        -Action Allow -Profile Any | Out-Null
    Write-Host "Created firewall rule: $RuleName" -ForegroundColor Green
}

Write-Host ""
Write-Host "Windows Firewall now allows inbound TCP $Port from $RemoteAddress." -ForegroundColor Green
Write-Host "Still required on the router/firewall:" -ForegroundColor Cyan
Write-Host "  Forward WAN TCP $Port to this machine's LAN IP on TCP $Port."
Write-Host ""
Write-Host "WARNING: direct HTTP is unencrypted. Use HTTPS or a VPN for real company data." -ForegroundColor Yellow
