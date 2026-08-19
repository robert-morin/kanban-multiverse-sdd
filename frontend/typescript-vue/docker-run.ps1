$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-vue:local'
$Port = 3001
$BackendUrl = 'http://127.0.0.1:5000'

Write-Host 'Building Vue frontend image...'
docker build -t $ImageName --build-arg VITE_BACKEND_BASE_URL=$BackendUrl --build-arg VITE_PROXY_TARGET=$BackendUrl .

Write-Host 'Running container on port 3001...'
docker run --rm -d --name kanban-vue-local -p "$Port:3001" $ImageName

Write-Host 'Smoke check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port" -UseBasicParsing | Out-Null
  Write-Host 'Vue frontend is serving.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-vue-local'
}
