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

function Ensure-Available([string]$url, [int]$timeoutSeconds = 60) {
    $deadline = (Get-Date).AddSeconds($timeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 400) { return $response }
        }
        catch {
            Start-Sleep -Seconds 2
        }
    }
    throw "Timed out waiting for $url"
}

function Start-LocalProcess([string]$workingDirectory, [string]$command, [string]$logPath) {
    return Start-Process -FilePath 'cmd.exe' `
        -ArgumentList '/c', $command `
        -WorkingDirectory (Join-Path $root $workingDirectory) `
        -RedirectStandardOutput $logPath `
        -RedirectStandardError ($logPath -replace '\.log$', '.err.log') `
        -PassThru
}

foreach ($entry in $selected) {
    $resultDir = Join-Path $root (Join-Path 'test-results' $entry.name)
    New-Item -ItemType Directory -Force -Path $resultDir | Out-Null

    $backendProcess = $null
    $frontendProcess = $null
    $previousProxyTarget = $env:VITE_PROXY_TARGET

    try {
        $backendPath = "backend/$($entry.backend)"
        $backendLog = Join-Path $resultDir 'backend.log'
        if ($entry.backend -eq 'python-flask') {
            $backendCommand = "python -m flask --app wsgi run --host 0.0.0.0 --port $($entry.backendPort)"
        }
        else {
            $backendCommand = "mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=$($entry.backendPort)"
        }
        $backendProcess = Start-LocalProcess $backendPath $backendCommand $backendLog
        Ensure-Available "http://127.0.0.1:$($entry.backendPort)/api/v1/health" | Out-Null

        $frontendPath = "frontend/$($entry.frontend)"
        $frontendLog = Join-Path $resultDir 'frontend.log'
        $env:VITE_PROXY_TARGET = $entry.proxyTarget
        $env:VITE_BACKEND_BASE_URL = ''
        $frontendCommand = "npm run dev -- --host 0.0.0.0 --port $($entry.frontendPort)"
        $frontendProcess = Start-LocalProcess $frontendPath $frontendCommand $frontendLog
        Ensure-Available "$($entry.frontendOrigin)/" | Out-Null
        Ensure-Available "$($entry.frontendOrigin)/api/v1/health" | Out-Null

        $playwrightLog = Join-Path $resultDir 'playwright.log'
        $env:TEST_BASE_URL = $entry.frontendOrigin
        Push-Location $root
        try {
            $playwrightOutput = & npx playwright test -c tests/e2e/playwright.config.ts --project=desktop --project=mobile 2>&1
            $playwrightOutput | Set-Content -Path $playwrightLog
            if ($LASTEXITCODE -ne 0) {
                throw "Playwright checks failed for $($entry.name). See $playwrightLog"
            }
        }
        finally {
            Pop-Location
        }

        Write-Host "PASS $($entry.name): frontend at $($entry.frontendOrigin), backend at $($entry.proxyTarget)"
    }
    finally {
        if ($null -ne $env:VITE_PROXY_TARGET) {
            if ($null -eq $previousProxyTarget) { Remove-Item Env:VITE_PROXY_TARGET -ErrorAction SilentlyContinue } else { $env:VITE_PROXY_TARGET = $previousProxyTarget }
        }
        if ($null -ne $env:VITE_BACKEND_BASE_URL) {
            if ($null -eq $previousProxyTarget) { Remove-Item Env:VITE_BACKEND_BASE_URL -ErrorAction SilentlyContinue } else { $env:VITE_BACKEND_BASE_URL = '' }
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
