$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-flask:local'
$Port = 5000
$AllowedOrigins = 'http://localhost:3000,http://localhost:3001'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path

Write-Host 'Building Flask image...'
docker build -t $ImageName -f (Join-Path $Root 'backend/python-flask/Dockerfile') $Root

Write-Host 'Running container on port 5000...'
docker run --rm -d --name kanban-flask-local -p "$Port:5000" -e PORT=5000 -e ALLOWED_ORIGINS=$AllowedOrigins $ImageName

Write-Host 'Health check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port/api/v1/health" -UseBasicParsing | Out-Null
  Write-Host 'Flask backend is healthy.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-flask-local'
}
