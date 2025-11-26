# Script para actualizar la contraseña del usuario admin
# Usa el endpoint de debug del backend para generar el hash BCrypt correcto

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Actualizando contraseña de admin" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$username = "admin"
$password = "password123"
$url = "http://localhost:8080/api/debug/update-password?username=$username&password=$password"

try {
    Write-Host "Enviando petición POST a $url..." -ForegroundColor Yellow
    Write-Host ""
    
    $response = Invoke-RestMethod -Uri $url -Method POST -ContentType "application/json"
    
    Write-Host "RESPUESTA DEL SERVIDOR:" -ForegroundColor Green
    Write-Host "======================" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host ""
    
    if ($response.status -eq "SUCCESS") {
        Write-Host "✅ ¡ÉXITO! Contraseña actualizada correctamente" -ForegroundColor Green
        Write-Host ""
        Write-Host "Nuevo hash BCrypt:" -ForegroundColor Cyan
        Write-Host $response.fullNewHash -ForegroundColor White
        Write-Host ""
        Write-Host "Ahora puedes intentar hacer login con:" -ForegroundColor Yellow
        Write-Host "  Usuario: admin" -ForegroundColor White
        Write-Host "  Contraseña: password123" -ForegroundColor White
    } else {
        Write-Host "❌ ERROR: $($response.message)" -ForegroundColor Red
    }
    
} catch {
    Write-Host "❌ Error al conectar con el servidor:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "Asegúrate de que el backend esté corriendo en http://localhost:8080" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Presiona cualquier tecla para continuar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
