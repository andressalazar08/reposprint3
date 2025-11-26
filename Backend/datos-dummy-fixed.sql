-- ============================================
-- Script para agregar datos DUMMY a FleetGuard360
-- Incluye: vehículos, ubicaciones en tiempo real, historial, alertas
-- ============================================

USE fleetguard360;

-- ============================================
-- 1. CREAR TABLAS ADICIONALES
-- ============================================

-- Tabla de ubicaciones de vehículos (tracking en tiempo real)
CREATE TABLE IF NOT EXISTS vehicle_locations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id BIGINT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    speed DECIMAL(5, 2) DEFAULT 0.0,
    direction INT DEFAULT 0,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    INDEX idx_vehicle_timestamp (vehicle_id, timestamp),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de alertas
CREATE TABLE IF NOT EXISTS alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id BIGINT NOT NULL,
    type ENUM('SPEED', 'GEOFENCE', 'MAINTENANCE', 'FUEL', 'EMERGENCY', 'ENGINE') NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_by BIGINT,
    acknowledged_at DATETIME,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
    FOREIGN KEY (acknowledged_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_vehicle (vehicle_id),
    INDEX idx_severity (severity),
    INDEX idx_status (acknowledged, resolved),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- 2. AGREGAR MÁS VEHÍCULOS
-- ============================================

INSERT INTO vehicles (license_plate, model, capacity, status, fuel_type, year, brand, created_at, updated_at)
VALUES 
    ('DEF456', 'Mercedes-Benz Actros', 20000, 'AVAILABLE', 'DIESEL', 2022, 'Mercedes-Benz', NOW(), NOW()),
    ('GHI789', 'Scania R450', 25000, 'IN_USE', 'DIESEL', 2023, 'Scania', NOW(), NOW()),
    ('JKL012', 'Volvo FH16', 30000, 'AVAILABLE', 'DIESEL', 2023, 'Volvo', NOW(), NOW()),
    ('MNO345', 'Kenworth T680', 22000, 'IN_USE', 'DIESEL', 2021, 'Kenworth', NOW(), NOW()),
    ('PQR678', 'Freightliner Cascadia', 24000, 'MAINTENANCE', 'DIESEL', 2020, 'Freightliner', NOW(), NOW()),
    ('STU901', 'International ProStar', 21000, 'AVAILABLE', 'DIESEL', 2022, 'International', NOW(), NOW()),
    ('VWX234', 'Mack Anthem', 23000, 'INACTIVE', 'DIESEL', 2021, 'Mack', NOW(), NOW()),
    ('YZA567', 'Peterbilt 579', 26000, 'IN_USE', 'DIESEL', 2023, 'Peterbilt', NOW(), NOW()),
    ('BCD890', 'DAF XF', 28000, 'AVAILABLE', 'DIESEL', 2022, 'DAF', NOW(), NOW()),
    ('EFG123', 'MAN TGX', 27000, 'IN_USE', 'DIESEL', 2023, 'MAN', NOW(), NOW())
ON DUPLICATE KEY UPDATE license_plate=license_plate;

-- ============================================
-- 3. UBICACIONES EN TIEMPO REAL
-- (Coordenadas en Medellín, Colombia)
-- ============================================

-- Limpiar ubicaciones antiguas
DELETE FROM vehicle_locations WHERE timestamp < DATE_SUB(NOW(), INTERVAL 1 HOUR);

-- Ubicaciones actuales (última hora)
INSERT INTO vehicle_locations (vehicle_id, latitude, longitude, speed, direction, timestamp)
SELECT 
    v.id,
    6.2476 + (RAND() * 0.05 - 0.025),  -- Medellín, Colombia (lat)
    -75.5658 + (RAND() * 0.05 - 0.025), -- Medellín, Colombia (lon)
    CASE 
        WHEN v.status IN ('AVAILABLE', 'IN_USE') THEN FLOOR(20 + RAND() * 60)
        ELSE 0
    END as speed,
    FLOOR(RAND() * 360) as direction,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 60) MINUTE) as timestamp
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE', 'MAINTENANCE');

-- ============================================
-- 4. HISTORIAL DE UBICACIONES (últimas 24 horas)
-- ============================================

-- Generar 100 registros de historial por cada vehículo activo
INSERT INTO vehicle_locations (vehicle_id, latitude, longitude, speed, direction, timestamp)
SELECT 
    v.id,
    6.2476 + (RAND() * 0.1 - 0.05),
    -75.5658 + (RAND() * 0.1 - 0.05),
    FLOOR(10 + RAND() * 70),
    FLOOR(RAND() * 360),
    DATE_SUB(NOW(), INTERVAL numbers.n * 15 MINUTE)
FROM vehicles v
CROSS JOIN (
    SELECT 0 as n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL 
    SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL 
    SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL 
    SELECT 12 UNION ALL SELECT 13 UNION ALL SELECT 14 UNION ALL SELECT 15 UNION ALL 
    SELECT 16 UNION ALL SELECT 17 UNION ALL SELECT 18 UNION ALL SELECT 19 UNION ALL 
    SELECT 20 UNION ALL SELECT 21 UNION ALL SELECT 22 UNION ALL SELECT 23 UNION ALL 
    SELECT 24 UNION ALL SELECT 25 UNION ALL SELECT 26 UNION ALL SELECT 27 UNION ALL 
    SELECT 28 UNION ALL SELECT 29 UNION ALL SELECT 30 UNION ALL SELECT 31 UNION ALL 
    SELECT 32 UNION ALL SELECT 33 UNION ALL SELECT 34 UNION ALL SELECT 35 UNION ALL 
    SELECT 36 UNION ALL SELECT 37 UNION ALL SELECT 38 UNION ALL SELECT 39 UNION ALL 
    SELECT 40 UNION ALL SELECT 41 UNION ALL SELECT 42 UNION ALL SELECT 43 UNION ALL 
    SELECT 44 UNION ALL SELECT 45 UNION ALL SELECT 46 UNION ALL SELECT 47 UNION ALL 
    SELECT 48 UNION ALL SELECT 49 UNION ALL SELECT 50 UNION ALL SELECT 51 UNION ALL 
    SELECT 52 UNION ALL SELECT 53 UNION ALL SELECT 54 UNION ALL SELECT 55 UNION ALL 
    SELECT 56 UNION ALL SELECT 57 UNION ALL SELECT 58 UNION ALL SELECT 59 UNION ALL 
    SELECT 60 UNION ALL SELECT 61 UNION ALL SELECT 62 UNION ALL SELECT 63 UNION ALL 
    SELECT 64 UNION ALL SELECT 65 UNION ALL SELECT 66 UNION ALL SELECT 67 UNION ALL 
    SELECT 68 UNION ALL SELECT 69 UNION ALL SELECT 70 UNION ALL SELECT 71 UNION ALL 
    SELECT 72 UNION ALL SELECT 73 UNION ALL SELECT 74 UNION ALL SELECT 75 UNION ALL 
    SELECT 76 UNION ALL SELECT 77 UNION ALL SELECT 78 UNION ALL SELECT 79 UNION ALL 
    SELECT 80 UNION ALL SELECT 81 UNION ALL SELECT 82 UNION ALL SELECT 83 UNION ALL 
    SELECT 84 UNION ALL SELECT 85 UNION ALL SELECT 86 UNION ALL SELECT 87 UNION ALL 
    SELECT 88 UNION ALL SELECT 89 UNION ALL SELECT 90 UNION ALL SELECT 91 UNION ALL 
    SELECT 92 UNION ALL SELECT 93 UNION ALL SELECT 94 UNION ALL SELECT 95
) numbers
WHERE v.status IN ('AVAILABLE', 'IN_USE');

-- ============================================
-- 5. ALERTAS
-- ============================================

-- Alertas de exceso de velocidad
INSERT INTO alerts (vehicle_id, type, severity, title, description, latitude, longitude, acknowledged, created_at)
SELECT 
    v.id,
    'SPEED',
    'HIGH',
    CONCAT('Exceso de velocidad - ', v.license_plate),
    CONCAT('El vehículo ', v.license_plate, ' superó los 90 km/h en zona urbana'),
    6.2476 + (RAND() * 0.05 - 0.025),
    -75.5658 + (RAND() * 0.05 - 0.025),
    FALSE,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 6) HOUR)
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE')
LIMIT 3;

-- Alertas de mantenimiento
INSERT INTO alerts (vehicle_id, type, severity, title, description, acknowledged, created_at)
SELECT 
    v.id,
    'MAINTENANCE',
    'MEDIUM',
    CONCAT('Mantenimiento programado - ', v.license_plate),
    CONCAT('El vehículo ', v.license_plate, ' requiere mantenimiento preventivo en 500 km'),
    FALSE,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 12) HOUR)
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE', 'MAINTENANCE')
LIMIT 5;

-- Alertas de combustible bajo
INSERT INTO alerts (vehicle_id, type, severity, title, description, acknowledged, created_at)
SELECT 
    v.id,
    'FUEL',
    'MEDIUM',
    CONCAT('Combustible bajo - ', v.license_plate),
    CONCAT('El nivel de combustible del vehículo ', v.license_plate, ' está por debajo del 20%'),
    FALSE,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 3) HOUR)
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE')
LIMIT 2;

-- Alerta crítica de motor
INSERT INTO alerts (vehicle_id, type, severity, title, description, latitude, longitude, acknowledged, created_at)
SELECT 
    v.id,
    'ENGINE',
    'CRITICAL',
    CONCAT('Alerta crítica de motor - ', v.license_plate),
    CONCAT('Temperatura del motor excede límites seguros en ', v.license_plate),
    6.2476 + (RAND() * 0.05 - 0.025),
    -75.5658 + (RAND() * 0.05 - 0.025),
    FALSE,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 2) HOUR)
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE')
LIMIT 1;

-- Alerta de salida de geovalla
INSERT INTO alerts (vehicle_id, type, severity, title, description, latitude, longitude, acknowledged, created_at)
SELECT 
    v.id,
    'GEOFENCE',
    'HIGH',
    CONCAT('Salida de zona autorizada - ', v.license_plate),
    CONCAT('El vehículo ', v.license_plate, ' salió de la zona de operación autorizada'),
    6.2476 + (RAND() * 0.05 - 0.025),
    -75.5658 + (RAND() * 0.05 - 0.025),
    FALSE,
    DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 4) HOUR)
FROM vehicles v
WHERE v.status IN ('AVAILABLE', 'IN_USE')
LIMIT 2;

-- Algunas alertas ya reconocidas
UPDATE alerts 
SET 
    acknowledged = TRUE,
    acknowledged_by = (SELECT id FROM users WHERE username = 'admin' LIMIT 1),
    acknowledged_at = DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 2) HOUR)
WHERE id IN (SELECT id FROM (SELECT id FROM alerts ORDER BY RAND() LIMIT 3) tmp);

-- Algunas alertas resueltas
UPDATE alerts 
SET 
    resolved = TRUE,
    resolved_at = DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 1) HOUR)
WHERE acknowledged = TRUE
LIMIT 2;

-- ============================================
-- 6. VERIFICACIÓN
-- ============================================

SELECT 'RESUMEN DE DATOS INSERTADOS:' as '';
SELECT '=====================================' as '';
SELECT CONCAT('Total de vehículos: ', COUNT(*)) as 'Vehículos' FROM vehicles;
SELECT CONCAT('Ubicaciones en tiempo real: ', COUNT(*)) as 'Ubicaciones' FROM vehicle_locations WHERE timestamp > DATE_SUB(NOW(), INTERVAL 1 HOUR);
SELECT CONCAT('Historial de ubicaciones: ', COUNT(*)) as 'Historial' FROM vehicle_locations WHERE timestamp <= DATE_SUB(NOW(), INTERVAL 1 HOUR);
SELECT CONCAT('Total de alertas: ', COUNT(*)) as 'Alertas' FROM alerts;
SELECT CONCAT('Alertas activas: ', COUNT(*)) as 'Alertas Activas' FROM alerts WHERE acknowledged = FALSE;
SELECT CONCAT('Alertas críticas: ', COUNT(*)) as 'Alertas Críticas' FROM alerts WHERE severity = 'CRITICAL';

SELECT '=====================================' as '';
SELECT 'DATOS DUMMY CARGADOS EXITOSAMENTE!' as '';
SELECT '=====================================' as '';
