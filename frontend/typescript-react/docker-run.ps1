$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-react:local'
$Port = 3000
$BackendUrl = 'http://127.0.0.1:5000'

Write-Host 'Building React frontend image...'
docker build -t $ImageName --build-arg VITE_BACKEND_BASE_URL=$BackendUrl --build-arg VITE_PROXY_TARGET=$BackendUrl .

Write-Host 'Running container on port 3000...'
docker run --rm -d --name kanban-react-local -p "$Port:3000" $ImageName

Write-Host 'Smoke check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port" -UseBasicParsing | Out-Null
  Write-Host 'React frontend is serving.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-react-local'
}
