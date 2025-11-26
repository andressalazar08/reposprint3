# FleetGuard360 - Script de inicio para desarrollo
# Ejecuta este script para iniciar el frontend en modo desarrollo

Write-Host "🚀 Iniciando FleetGuard360 Frontend..." -ForegroundColor Green
Write-Host ""

# Verificar si existen node_modules
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Instalando dependencias..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Verificar si existe .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "⚙️  Creando archivo .env.local..." -ForegroundColor Yellow
    Copy-Item ".env.local.example" ".env.local"
    Write-Host ""
}

Write-Host "✅ Dependencias listas" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Información importante:" -ForegroundColor Cyan
Write-Host "   - Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   - Backend debe estar corriendo en: http://localhost:8080" -ForegroundColor White
Write-Host ""
Write-Host "👤 Usuarios de prueba:" -ForegroundColor Cyan
Write-Host "   Admin:    admin / admin123" -ForegroundColor White
Write-Host "   Operator: operator / operator123" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Iniciando servidor de desarrollo..." -ForegroundColor Green
Write-Host ""

# Iniciar el servidor de desarrollo
npm run dev
