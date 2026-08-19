[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [uri]$FrontendUrl
)

$ErrorActionPreference = 'Stop'
$frontend = Invoke-WebRequest -Uri $FrontendUrl -UseBasicParsing -TimeoutSec 10
if ($frontend.StatusCode -ne 200) {
    throw "Frontend did not return HTTP 200: $($frontend.StatusCode)"
}

$healthUrl = [uri]::new($FrontendUrl, 'api/v1/health')
$health = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 10
if ($health.StatusCode -ne 200) {
    throw "Proxied health request did not return HTTP 200: $($health.StatusCode)"
}

$payload = $health.Content | ConvertFrom-Json
if ($payload.status -ne 'ok') {
    throw "Proxied health request returned an unexpected payload: $($health.Content)"
}

Write-Host "PASS ${FrontendUrl}: frontend shell and same-origin /api/v1/health are reachable."
