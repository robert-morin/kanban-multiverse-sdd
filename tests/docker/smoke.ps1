$ErrorActionPreference = 'Stop'

$variants = @(
  @{ Name='spring-boot'; Type='backend'; Path='backend/java-spring-boot'; Image='kanban-spring-boot:local'; Port=8080; Url='http://localhost:8080/api/v1/health'; Container='kanban-spring-boot-local' },
  @{ Name='flask'; Type='backend'; Path='backend/python-flask'; Image='kanban-flask:local'; Port=5000; Url='http://localhost:5000/api/v1/health'; Container='kanban-flask-local' },
  @{ Name='react'; Type='frontend'; Path='frontend/typescript-react'; Image='kanban-react:local'; Port=3000; Url='http://localhost:3000'; Container='kanban-react-local' },
  @{ Name='vue'; Type='frontend'; Path='frontend/typescript-vue'; Image='kanban-vue:local'; Port=3001; Url='http://localhost:3001'; Container='kanban-vue-local' }
)

foreach ($variant in $variants) {
  $usesRootContext = $variant.Name -in @('flask', 'react', 'vue')
  $buildContext = if ($usesRootContext) { '.' } else { $variant.Path }
  $dockerfile = if ($usesRootContext) { "$($variant.Path)/Dockerfile" } else { 'Dockerfile' }
  Push-Location $buildContext
  try {
    Write-Host "Building $($variant.Name) ..."
    docker build -t $variant.Image -f $dockerfile . | Out-Null

    if ($LASTEXITCODE -ne 0) {
      throw "Docker build failed for $($variant.Name)"
    }

    $existingContainerId = docker ps -aq --filter "name=^/$($variant.Container)$"
    if (-not [string]::IsNullOrWhiteSpace(($existingContainerId -join ''))) {
      docker rm -f $existingContainerId | Out-Null
    }

    if ($variant.Type -eq 'backend') {
      $startedContainerId = docker run -d --name $variant.Container -p "$($variant.Port):$($variant.Port)" -e "PORT=$($variant.Port)" -e "ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001" $variant.Image
    }
    else {
      $startedContainerId = docker run -d --name $variant.Container -p "$($variant.Port):$($variant.Port)" $variant.Image
    }

    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($startedContainerId -join ''))) {
      throw "Docker run failed for $($variant.Name)"
    }

    $ok = $false
    $deadline = (Get-Date).AddSeconds(60)
    while ((Get-Date) -lt $deadline -and -not $ok) {
      try {
        $response = Invoke-WebRequest -Uri $variant.Url -UseBasicParsing -TimeoutSec 10
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 400) {
          if ($variant.Type -eq 'backend') {
            $payload = $response.Content
            if ($payload -match '"status"\s*:\s*"ok"' -or $payload -match 'status.*ok') {
              $ok = $true
            }
          }
          else {
            $ok = $true
          }
        }
      }
      catch {
        Start-Sleep -Seconds 2
      }
    }

    if (-not $ok) {
      Write-Host "Container diagnostics for $($variant.Name):"
      docker ps -a --filter "name=^/$($variant.Container)$" --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}' | Out-Host
      docker inspect --format 'status={{.State.Status}} exit={{.State.ExitCode}} health={{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}} error={{.State.Error}}' $variant.Container | Out-Host
      docker logs $variant.Container 2>&1 | Out-Host
      throw "Smoke test failed for $($variant.Name)"
    }

    Write-Host "Smoke test passed for $($variant.Name)"
  }
  finally {
    $containerId = docker ps -aq --filter "name=^/$($variant.Container)$"
    if (-not [string]::IsNullOrWhiteSpace(($containerId -join ''))) {
      docker rm -f $containerId | Out-Null
    }
    Pop-Location
  }
}

$pairings = @(
  @{ Name='react-spring-boot'; FrontendImage='kanban-react:local'; FrontendPort=3000; FrontendContainer='kanban-react-spring-boot-local'; BackendImage='kanban-spring-boot:local'; BackendPort=8080; BackendContainer='kanban-spring-boot-react-local' },
  @{ Name='react-flask'; FrontendImage='kanban-react:local'; FrontendPort=3000; FrontendContainer='kanban-react-flask-local'; BackendImage='kanban-flask:local'; BackendPort=5000; BackendContainer='kanban-flask-react-local' },
  @{ Name='vue-spring-boot'; FrontendImage='kanban-vue:local'; FrontendPort=3001; FrontendContainer='kanban-vue-spring-boot-local'; BackendImage='kanban-spring-boot:local'; BackendPort=8080; BackendContainer='kanban-spring-boot-vue-local' },
  @{ Name='vue-flask'; FrontendImage='kanban-vue:local'; FrontendPort=3001; FrontendContainer='kanban-vue-flask-local'; BackendImage='kanban-flask:local'; BackendPort=5000; BackendContainer='kanban-flask-vue-local' }
)

foreach ($pairing in $pairings) {
  $backendId = $null
  $frontendId = $null
  try {
    Write-Host "Testing pairing $($pairing.Name) ..."

    foreach ($containerName in @($pairing.BackendContainer, $pairing.FrontendContainer)) {
      $existingId = docker ps -aq --filter "name=^/$containerName$"
      if (-not [string]::IsNullOrWhiteSpace(($existingId -join ''))) {
        docker rm -f $existingId | Out-Null
      }
    }

    if ($pairing.BackendImage -eq 'kanban-spring-boot:local') {
      $backendId = docker run -d --name $pairing.BackendContainer -p "$($pairing.BackendPort):$($pairing.BackendPort)" -e "PORT=$($pairing.BackendPort)" -e "ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001" $pairing.BackendImage
    }
    else {
      $backendId = docker run -d --name $pairing.BackendContainer -p "$($pairing.BackendPort):$($pairing.BackendPort)" -e "PORT=$($pairing.BackendPort)" -e "ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001" $pairing.BackendImage
    }
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($backendId -join ''))) {
      throw "Backend container failed to start for $($pairing.Name)"
    }

    $backendReady = $false
    $deadline = (Get-Date).AddSeconds(60)
    while ((Get-Date) -lt $deadline -and -not $backendReady) {
      try {
        $health = Invoke-WebRequest -Uri "http://localhost:$($pairing.BackendPort)/api/v1/health" -UseBasicParsing -TimeoutSec 5
        $backendReady = $health.StatusCode -eq 200 -and $health.Content -match '"status"\s*:\s*"ok"'
      }
      catch {
        Start-Sleep -Seconds 2
      }
    }
    if (-not $backendReady) {
      throw "Backend readiness failed for $($pairing.Name)"
    }

    $frontendUrl = "http://localhost:$($pairing.FrontendPort)"
    $backendUrl = "http://host.docker.internal:$($pairing.BackendPort)"
    $frontendId = docker run -d --name $pairing.FrontendContainer -p "$($pairing.FrontendPort):$($pairing.FrontendPort)" --add-host=host.docker.internal:host-gateway -e "BACKEND_URL=$backendUrl" $pairing.FrontendImage
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace(($frontendId -join ''))) {
      throw "Frontend container failed to start for $($pairing.Name)"
    }

    $pairingReady = $false
    $deadline = (Get-Date).AddSeconds(60)
    while ((Get-Date) -lt $deadline -and -not $pairingReady) {
      try {
        $shell = Invoke-WebRequest -Uri $frontendUrl -UseBasicParsing -TimeoutSec 5
        $proxiedHealth = Invoke-WebRequest -Uri "$frontendUrl/api/v1/health" -UseBasicParsing -TimeoutSec 5
        $pairingReady = $shell.StatusCode -eq 200 -and $proxiedHealth.StatusCode -eq 200 -and $proxiedHealth.Content -match '"status"\s*:\s*"ok"'
      }
      catch {
        Start-Sleep -Seconds 2
      }
    }
    if (-not $pairingReady) {
      Write-Host "Pairing diagnostics for $($pairing.Name):"
      docker logs $pairing.FrontendContainer 2>&1 | Out-Host
      throw "Frontend API proxy failed for $($pairing.Name)"
    }

    Write-Host "Pairing passed for $($pairing.Name)"
  }
  finally {
    foreach ($containerName in @($pairing.FrontendContainer, $pairing.BackendContainer)) {
      $containerId = docker ps -aq --filter "name=^/$containerName$"
      if (-not [string]::IsNullOrWhiteSpace(($containerId -join ''))) {
        docker rm -f $containerId | Out-Null
      }
    }
  }
}

Write-Host 'All Docker smoke checks passed.'
