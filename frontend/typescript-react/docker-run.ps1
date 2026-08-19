$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-react:local'
$Port = 3000
$BackendUrl = 'http://127.0.0.1:5000'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path

Write-Host 'Building React frontend image...'
docker build -t $ImageName -f (Join-Path $Root 'frontend/typescript-react/Dockerfile') --build-arg VITE_BACKEND_BASE_URL=$BackendUrl --build-arg VITE_PROXY_TARGET=$BackendUrl $Root

Write-Host 'Running container on port 3000...'
docker run --rm -d --name kanban-react-local -p "$Port:3000" -e "BACKEND_URL=$BackendUrl" $ImageName

Write-Host 'Smoke check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port" -UseBasicParsing | Out-Null
  Invoke-WebRequest -Uri "http://localhost:$Port/api/v1/health" -UseBasicParsing | Out-Null
  Write-Host 'React frontend is serving.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-react-local'
}
