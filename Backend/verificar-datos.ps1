# Script para verificar los datos dummy cargados en FleetGuard360

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    FleetGuard360 - Verificación de Datos" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$user = "fleetguard_user"
$pass = "FleetGuard2024!"
$db = "fleetguard360"

function Execute-Query {
    param(
        [string]$query,
        [string]$title
    )
    
    Write-Host $title -ForegroundColor Yellow
    Write-Host ("=" * $title.Length) -ForegroundColor Yellow
    
    $result = & $mysqlPath -u $user -p$pass $db -e $query 2>&1 | Where-Object { $_ -notmatch "Warning.*password" }
    $result | ForEach-Object { Write-Host $_ }
    Write-Host ""
}

# 1. Vehículos
Execute-Query "SELECT COUNT(*) as Total_Vehiculos FROM vehicles;" "1. Total de Vehículos"

Execute-Query "SELECT status, COUNT(*) as cantidad FROM vehicles GROUP BY status ORDER BY cantidad DESC;" "2. Vehículos por Estado"

Execute-Query "SELECT license_plate, brand, model, status FROM vehicles ORDER BY license_plate LIMIT 10;" "3. Primeros 10 Vehículos"

# 2. Ubicaciones
Execute-Query "SELECT COUNT(*) as Total_Ubicaciones FROM vehicle_locations;" "4. Total de Ubicaciones Registradas"

Execute-Query "SELECT COUNT(*) as Ubicaciones_Ultima_Hora FROM vehicle_locations WHERE timestamp > DATE_SUB(NOW(), INTERVAL 1 HOUR);" "5. Ubicaciones en la Última Hora"

Execute-Query "SELECT v.license_plate, vl.latitude, vl.longitude, vl.speed, vl.timestamp FROM vehicle_locations vl JOIN vehicles v ON v.id = vl.vehicle_id WHERE vl.timestamp > DATE_SUB(NOW(), INTERVAL 1 HOUR) ORDER BY vl.timestamp DESC LIMIT 5;" "6. Últimas 5 Ubicaciones"

# 3. Alertas
Execute-Query "SELECT COUNT(*) as Total_Alertas FROM alerts;" "7. Total de Alertas"

Execute-Query "SELECT type, COUNT(*) as cantidad FROM alerts GROUP BY type ORDER BY cantidad DESC;" "8. Alertas por Tipo"

Execute-Query "SELECT severity, COUNT(*) as cantidad FROM alerts GROUP BY severity ORDER BY FIELD(severity, 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW');" "9. Alertas por Severidad"

Execute-Query "SELECT COUNT(*) as Alertas_Activas FROM alerts WHERE acknowledged = FALSE;" "10. Alertas Activas (No Reconocidas)"

Execute-Query "SELECT a.type, a.severity, a.title, v.license_plate, a.created_at FROM alerts a JOIN vehicles v ON v.id = a.vehicle_id WHERE a.acknowledged = FALSE ORDER BY FIELD(a.severity, 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'), a.created_at DESC LIMIT 5;" "11. Top 5 Alertas Pendientes"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "        Verificación Completada" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Consejos:" -ForegroundColor Yellow
Write-Host "  - Refre ca el frontend (F5) para ver los cambios en el sidebar" -ForegroundColor White
Write-Host "  - Navega a /monitoring para ver el mapa en tiempo real" -ForegroundColor White
Write-Host "  - Navega a /alerts para ver las alertas generadas" -ForegroundColor White
Write-Host "  - Navega a /history para ver el historial de ubicaciones" -ForegroundColor White
Write-Host ""
