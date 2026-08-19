$ErrorActionPreference = 'Stop'

$ImageName = 'kanban-spring-boot:local'
$Port = 8080
$AllowedOrigins = 'http://localhost:3000,http://localhost:3001'

Write-Host 'Building Spring Boot image...'
docker build -t $ImageName .

Write-Host 'Running container on port 8080...'
docker run --rm -d --name kanban-spring-boot-local -p "$Port:8080" -e PORT=8080 -e ALLOWED_ORIGINS=$AllowedOrigins $ImageName

Write-Host 'Health check:'
try {
  Invoke-WebRequest -Uri "http://localhost:$Port/api/v1/health" -UseBasicParsing | Out-Null
  Write-Host 'Spring Boot backend is healthy.'
} finally {
  Write-Host 'Stop container with: docker stop kanban-spring-boot-local'
}
