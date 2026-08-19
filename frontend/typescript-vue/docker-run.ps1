$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-vue:local'
$Port = 3001
$BackendUrl = 'http://127.0.0.1:5000'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path

Write-Host 'Building Vue frontend image...'
docker build -t $ImageName -f (Join-Path $Root 'frontend/typescript-vue/Dockerfile') --build-arg VITE_BACKEND_BASE_URL=$BackendUrl --build-arg VITE_PROXY_TARGET=$BackendUrl $Root

Write-Host 'Running container on port 3001...'
docker run --rm -d --name kanban-vue-local -p "$Port:3001" -e "BACKEND_URL=$BackendUrl" $ImageName

Write-Host 'Smoke check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port" -UseBasicParsing | Out-Null
  Invoke-WebRequest -Uri "http://localhost:$Port/api/v1/health" -UseBasicParsing | Out-Null
  Write-Host 'Vue frontend is serving.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-vue-local'
}
