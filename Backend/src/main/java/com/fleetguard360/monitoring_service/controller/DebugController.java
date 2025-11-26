package com.fleetguard360.monitoring_service.controller;

import com.fleetguard360.monitoring_service.model.User;
import com.fleetguard360.monitoring_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Controlador de diagnóstico para verificar usuarios y contraseñas
 */
@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "*", maxAge = 3600)
public class DebugController {

    @Autowired
    private UserRepository userRepository;

    /**
     * Verifica el estado de un usuario y si la contraseña coincide
     * GET /api/debug/verify-user?username=admin&password=password123
     */
    @GetMapping("/verify-user")
    public ResponseEntity<Map<String, Object>> verifyUser(
            @RequestParam String username,
            @RequestParam String password) {
        
        Map<String, Object> response = new HashMap<>();
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        try {
            User user = userRepository.findByUsername(username).orElse(null);
            
            if (user == null) {
                response.put("status", "ERROR");
                response.put("message", "Usuario no encontrado");
                response.put("username", username);
                return ResponseEntity.ok(response);
            }
            
            boolean passwordMatches = encoder.matches(password, user.getPassword());
            
            response.put("status", "SUCCESS");
            response.put("username", user.getUsername());
            response.put("enabled", user.isEnabled());
            response.put("failedAttempts", user.getFailedAttempts());
            response.put("lockTime", user.getLockTime());
            response.put("passwordMatches", passwordMatches);
            response.put("passwordHash", user.getPassword().substring(0, 30) + "...");
            response.put("roles", user.getRoles().stream()
                    .map(role -> role.getName())
                    .toList());
            
            if (!passwordMatches) {
                response.put("expectedPassword", password);
                response.put("message", "⚠️ La contraseña NO coincide con el hash en la BD");
            } else {
                response.put("message", "✅ La contraseña coincide correctamente");
            }
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("status", "ERROR");
            response.put("message", "Error al verificar usuario: " + e.getMessage());
            response.put("error", e.getClass().getName());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Lista todos los usuarios
     * GET /api/debug/users
     */
    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> listUsers() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            var users = userRepository.findAll();
            response.put("status", "SUCCESS");
            response.put("totalUsers", users.size());
            response.put("users", users.stream().map(user -> {
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("username", user.getUsername());
                userInfo.put("enabled", user.isEnabled());
                userInfo.put("failedAttempts", user.getFailedAttempts());
                userInfo.put("lockTime", user.getLockTime());
                userInfo.put("passwordHash", user.getPassword().substring(0, 30) + "...");
                return userInfo;
            }).toList());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("status", "ERROR");
            response.put("message", "Error al listar usuarios: " + e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Genera un hash BCrypt para una contraseña
     * GET /api/debug/generate-hash?password=password123
     */
    @GetMapping("/generate-hash")
    public ResponseEntity<Map<String, Object>> generateHash(@RequestParam String password) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
            String hash = encoder.encode(password);
            
            response.put("status", "SUCCESS");
            response.put("password", password);
            response.put("hash", hash);
            response.put("hashLength", hash.length());
            response.put("message", "Hash BCrypt generado correctamente");
            
            // Verificar que el hash funciona
            boolean matches = encoder.matches(password, hash);
            response.put("verification", matches ? "✅ Hash verificado correctamente" : "❌ Error en verificación");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("status", "ERROR");
            response.put("message", "Error al generar hash: " + e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Actualiza la contraseña de un usuario directamente
     * POST /api/debug/update-password?username=admin&password=password123
     */
    @PostMapping("/update-password")
    public ResponseEntity<Map<String, Object>> updatePassword(
            @RequestParam String username,
            @RequestParam String password) {
        
        Map<String, Object> response = new HashMap<>();
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        try {
            User user = userRepository.findByUsername(username).orElse(null);
            
            if (user == null) {
                response.put("status", "ERROR");
                response.put("message", "Usuario no encontrado");
                return ResponseEntity.ok(response);
            }
            
            String oldHash = user.getPassword();
            String newHash = encoder.encode(password);
            
            user.setPassword(newHash);
            user.setFailedAttempts(0);
            user.setLockTime(null);
            user.setEnabled(true);
            
            userRepository.save(user);
            
            response.put("status", "SUCCESS");
            response.put("username", username);
            response.put("oldHash", oldHash.substring(0, 30) + "...");
            response.put("newHash", newHash.substring(0, 30) + "...");
            response.put("fullNewHash", newHash);
            response.put("enabled", user.isEnabled());
            response.put("failedAttempts", user.getFailedAttempts());
            response.put("message", "✅ Contraseña actualizada correctamente. Ahora puedes hacer login.");
            
            // Verificar que funciona
            boolean matches = encoder.matches(password, newHash);
            response.put("verification", matches ? "✅ Hash funciona correctamente" : "❌ Error en verificación");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("status", "ERROR");
            response.put("message", "Error al actualizar contraseña: " + e.getMessage());
            response.put("error", e.getClass().getName());
            return ResponseEntity.ok(response);
        }
    }
}
