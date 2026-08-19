$ErrorActionPreference = 'Stop'

$variants = @(
  @{ Name='spring-boot'; Type='backend'; Path='backend/java-spring-boot'; Image='kanban-spring-boot:local'; Port=8080; Url='http://localhost:8080/api/v1/health'; Container='kanban-spring-boot-local' },
  @{ Name='flask'; Type='backend'; Path='backend/python-flask'; Image='kanban-flask:local'; Port=5000; Url='http://localhost:5000/api/v1/health'; Container='kanban-flask-local' },
  @{ Name='react'; Type='frontend'; Path='frontend/typescript-react'; Image='kanban-react:local'; Port=3000; Url='http://localhost:3000'; Container='kanban-react-local' },
  @{ Name='vue'; Type='frontend'; Path='frontend/typescript-vue'; Image='kanban-vue:local'; Port=3001; Url='http://localhost:3001'; Container='kanban-vue-local' }
)

foreach ($variant in $variants) {
  Push-Location $variant.Path
  try {
    Write-Host "Building $($variant.Name) ..."
    docker build -t $variant.Image . | Out-Null

    if ($LASTEXITCODE -ne 0) {
      throw "Docker build failed for $($variant.Name)"
    }

    try {
      docker rm -f $variant.Container *> $null
    }
    catch {
      # Ignore missing container.
    }

    if ($variant.Type -eq 'backend') {
      docker run --rm -d --name $variant.Container -p "$($variant.Port):$($variant.Port)" -e PORT=$variant.Port -e ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001 $variant.Image | Out-Null
    }
    else {
      docker run --rm -d --name $variant.Container -p "$($variant.Port):$($variant.Port)" $variant.Image | Out-Null
    }

    if ($LASTEXITCODE -ne 0) {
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
      throw "Smoke test failed for $($variant.Name)"
    }

    Write-Host "Smoke test passed for $($variant.Name)"
  }
  finally {
    try {
      docker rm -f $variant.Container *> $null
    }
    catch {
      # Ignore missing container.
    }
    Pop-Location
  }
}

Write-Host 'All Docker smoke checks passed.'
