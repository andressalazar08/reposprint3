-- Script para desbloquear usuarios y verificar credenciales en FleetGuard360
-- Ejecutar en MySQL Workbench o desde terminal

USE fleetguard360;

-- 1. Ver todos los usuarios y su estado
SELECT 
    id, 
    username, 
    enabled, 
    failed_attempts, 
    lock_time,
    CASE 
        WHEN lock_time IS NULL THEN 'No bloqueado'
        WHEN lock_time < NOW() - INTERVAL 15 MINUTE THEN 'Bloqueo expirado'
        ELSE 'Bloqueado'
    END as estado_bloqueo
FROM users;

-- 2. Desbloquear TODOS los usuarios
UPDATE users 
SET failed_attempts = 0, 
    lock_time = NULL,
    enabled = true
WHERE id > 0;

-- 3. Verificar que se desbloquearon
SELECT 
    id, 
    username, 
    enabled, 
    failed_attempts, 
    lock_time
FROM users;

-- 4. Ver los roles de cada usuario
SELECT 
    u.username, 
    r.name as rol,
    u.enabled,
    u.failed_attempts
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
ORDER BY u.username;

-- 5. Información de contraseñas
-- NOTA: Todos los usuarios tienen la contraseña: password123
-- Hash BCrypt: $2a$10$Xl0yhvzLIaJCDdKBS.jrduKxn8B5HDzOLMFsODgNyFLPu0rHOdHu2

SELECT '==========================================' as '';
SELECT 'CREDENCIALES DE ACCESO' as '';
SELECT '==========================================' as '';
SELECT 'Usuario: admin     | Contraseña: password123' as 'ADMIN';
SELECT 'Usuario: jperez    | Contraseña: password123' as 'FLEET_MANAGER';
SELECT 'Usuario: mgarcia   | Contraseña: password123' as 'USER';
SELECT '==========================================' as '';
