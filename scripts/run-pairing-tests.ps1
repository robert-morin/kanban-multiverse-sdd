[CmdletBinding()]
param(
    [string]$Pairing,
    [switch]$All,
    [switch]$KeepProcesses
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$matrixPath = Join-Path $root 'tests/e2e/pairing-matrix.json'
$matrix = Get-Content $matrixPath -Raw | ConvertFrom-Json

if (-not $All -and [string]::IsNullOrWhiteSpace($Pairing)) {
    throw 'Specify -Pairing <name> or -All.'
}

$selected = if ($All) { @($matrix) } else { @($matrix | Where-Object { $_.name -eq $Pairing }) }
if ($selected.Count -eq 0) {
    throw "Pairing not found: $Pairing"
}

function Wait-Http([string]$url, [int]$timeoutSeconds = 60) {
    $deadline = (Get-Date).AddSeconds($timeoutSeconds)
    do {
        try {
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -eq 200) {
                return $response
            }
        } catch {
            # The process may still be starting.
        }
    } while ((Get-Date) -lt $deadline)
    throw "Timed out waiting for $url"
}

function Start-VariantProcess($path, [string]$arguments, [string]$logPath) {
    $process = Start-Process -FilePath 'cmd.exe' `
        -ArgumentList '/c', $arguments `
        -WorkingDirectory (Join-Path $root $path) `
        -RedirectStandardOutput $logPath `
        -RedirectStandardError ($logPath -replace '\.log$', '.err.log') `
        -PassThru
    return $process
}

foreach ($entry in $selected) {
    $resultDir = Join-Path $root (Join-Path 'test-results' $entry.name)
    New-Item -ItemType Directory -Force -Path $resultDir | Out-Null
    $backendProcess = $null
    $frontendProcess = $null
    $previousProxyTarget = $env:VITE_PROXY_TARGET

    try {
        $backendLog = Join-Path $resultDir 'backend.log'
        $frontendLog = Join-Path $resultDir 'frontend.log'
        if ($entry.backendPath -like '*python-flask*') {
            $backendCommand = "flask --app wsgi run --host 0.0.0.0 --port $($entry.backendPort)"
        } else {
            $backendCommand = "mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=$($entry.backendPort)"
        }
        $backendProcess = Start-VariantProcess $entry.backendPath $backendCommand $backendLog
        Wait-Http "http://127.0.0.1:$($entry.backendPort)/api/v1/health" | Out-Null

        $env:VITE_PROXY_TARGET = $entry.proxyTarget
        $frontendCommand = "npm run dev -- --host 0.0.0.0 --port $($entry.frontendPort)"
        $frontendProcess = Start-VariantProcess $entry.frontendPath $frontendCommand $frontendLog
        Wait-Http "$($entry.frontendOrigin)/" | Out-Null
        $health = Wait-Http "$($entry.frontendOrigin)/api/v1/health"
        $payload = $health.Content | ConvertFrom-Json
        if ($payload.status -ne 'ok') {
            throw "Frontend proxy health check returned an unexpected status: $($health.Content)"
        }
        Write-Host "PASS $($entry.name): $($entry.frontendOrigin)/api/v1/health -> $($entry.proxyTarget)"
    } finally {
        if ($env:VITE_PROXY_TARGET) {
            if ($null -eq $previousProxyTarget) { Remove-Item Env:VITE_PROXY_TARGET } else { $env:VITE_PROXY_TARGET = $previousProxyTarget }
        }
        if (-not $KeepProcesses) {
            foreach ($process in @($frontendProcess, $backendProcess)) {
                if ($null -ne $process -and -not $process.HasExited) {
                    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
                }
            }
        }
    }
}
