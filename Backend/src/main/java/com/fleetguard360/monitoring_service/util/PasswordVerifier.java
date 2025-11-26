package com.fleetguard360.monitoring_service.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utilidad para verificar y generar hashes de contraseñas BCrypt
 */
public class PasswordVerifier {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        String plainPassword = "password123";
        String hashFromDB = "$2a$10$Xl0yhvzLIaJCDdKBS.jrduKxn8B5HDzOLMFsODgNyFLPu0rHOdHu2";
        
        System.out.println("=================================");
        System.out.println("Password Verification Test");
        System.out.println("=================================");
        System.out.println("Plain password: " + plainPassword);
        System.out.println("Hash from DB: " + hashFromDB);
        System.out.println("");
        
        boolean matches = encoder.matches(plainPassword, hashFromDB);
        System.out.println("Does password match? " + matches);
        System.out.println("");
        
        if (!matches) {
            System.out.println("❌ Password does NOT match!");
            System.out.println("Generating new hash...");
            String newHash = encoder.encode(plainPassword);
            System.out.println("New hash: " + newHash);
            System.out.println("");
            System.out.println("SQL to update:");
            System.out.println("UPDATE users SET password = '" + newHash + "' WHERE username = 'admin';");
        } else {
            System.out.println("✅ Password matches correctly!");
        }
    }
}
