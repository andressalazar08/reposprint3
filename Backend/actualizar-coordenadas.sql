-- Script para actualizar coordenadas de vehículos en diferentes zonas de Medellín
-- Esto hará que cada vehículo tenga una ubicación distinta y visible en el mapa

-- Zona 1: El Poblado (Sur) - Vehículos 17, 18
UPDATE vehicle_locations SET 
    latitude = 6.2088 + (RAND() * 0.015), 
    longitude = -75.5736 + (RAND() * 0.015)
WHERE vehicle_id IN (17, 18);

-- Zona 2: Laureles (Oeste) - Vehículos 2, 6
UPDATE vehicle_locations SET 
    latitude = 6.2448 + (RAND() * 0.012), 
    longitude = -75.5968 + (RAND() * 0.012)
WHERE vehicle_id IN (2, 6);

-- Zona 3: Centro (La Candelaria) - Vehículos 7, 8
UPDATE vehicle_locations SET 
    latitude = 6.2518 + (RAND() * 0.010), 
    longitude = -75.5636 + (RAND() * 0.010)
WHERE vehicle_id IN (7, 8);

-- Zona 4: Belén (Suroeste) - Vehículos 9, 10
UPDATE vehicle_locations SET 
    latitude = 6.2358 + (RAND() * 0.013), 
    longitude = -75.5986 + (RAND() * 0.013)
WHERE vehicle_id IN (9, 10);

-- Zona 5: Robledo (Noroeste) - Vehículos 11, 12
UPDATE vehicle_locations SET 
    latitude = 6.2796 + (RAND() * 0.015), 
    longitude = -75.5973 + (RAND() * 0.015)
WHERE vehicle_id IN (11, 12);

-- Zona 6: Aranjuez (Norte) - Vehículos 13, 14
UPDATE vehicle_locations SET 
    latitude = 6.2778 + (RAND() * 0.012), 
    longitude = -75.5538 + (RAND() * 0.012)
WHERE vehicle_id IN (13, 14);

-- Zona 7: Manrique (Noreste) - Vehículos 16
UPDATE vehicle_locations SET 
    latitude = 6.2658 + (RAND() * 0.010), 
    longitude = -75.5398 + (RAND() * 0.010)
WHERE vehicle_id = 16;

-- Actualizar timestamps a hoy para que se vean en tiempo real
UPDATE vehicle_locations 
SET timestamp = DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 60) MINUTE)
WHERE vehicle_id IN (17, 18, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16);

-- Actualizar algunas alertas con las nuevas coordenadas
UPDATE alerts a
JOIN vehicle_locations vl ON a.vehicle_id = vl.vehicle_id 
SET a.latitude = vl.latitude, a.longitude = vl.longitude
WHERE vl.id IN (
    SELECT MAX(id) FROM vehicle_locations GROUP BY vehicle_id
);

-- Verificar resultados
SELECT 
    v.id,
    v.license_plate,
    vl.latitude,
    vl.longitude,
    vl.speed,
    vl.timestamp,
    CASE 
        WHEN vl.latitude BETWEEN 6.208 AND 6.224 THEN 'El Poblado (Sur)'
        WHEN vl.latitude BETWEEN 6.244 AND 6.257 AND vl.longitude BETWEEN -75.61 AND -75.585 THEN 'Laureles (Oeste)'
        WHEN vl.latitude BETWEEN 6.251 AND 6.262 THEN 'Centro'
        WHEN vl.latitude BETWEEN 6.235 AND 6.249 AND vl.longitude BETWEEN -75.61 AND -75.586 THEN 'Belén (Suroeste)'
        WHEN vl.latitude BETWEEN 6.279 AND 6.295 AND vl.longitude BETWEEN -75.61 AND -75.582 THEN 'Robledo (Noroeste)'
        WHEN vl.latitude BETWEEN 6.277 AND 6.290 AND vl.longitude BETWEEN -75.57 AND -75.54 THEN 'Aranjuez (Norte)'
        WHEN vl.latitude BETWEEN 6.265 AND 6.276 AND vl.longitude BETWEEN -75.55 AND -75.53 THEN 'Manrique (Noreste)'
        ELSE 'Otra zona'
    END as zona
FROM vehicles v
JOIN vehicle_locations vl ON v.id = vl.vehicle_id
WHERE vl.id IN (
    SELECT MAX(id) FROM vehicle_locations GROUP BY vehicle_id
)
ORDER BY v.id;
