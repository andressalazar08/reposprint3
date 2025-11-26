import { User, LoginCredentials, AuthResponse } from '@/lib/models/vehicle';
import { API_ENDPOINTS, apiRequest } from '@/lib/config';

/**
 * Realiza el login de un usuario contra el backend
 * Endpoint: POST /api/frontend/auth/login
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await apiRequest<User>(API_ENDPOINTS.AUTH_LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    return {
      user: response,
      token: `session-${response.id}`, // El backend usa sesiones, pero guardamos un identificador
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error al iniciar sesión');
  }
}

/**
 * Cierra la sesión del usuario
 * Endpoint: POST /api/frontend/auth/logout
 */
export async function logout(): Promise<void> {
  try {
    await apiRequest(API_ENDPOINTS.AUTH_LOGOUT, {
      method: 'POST',
    });
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    // Continuamos aunque falle el logout en el backend
  } finally {
    // Limpiar localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fleetguard_token');
      localStorage.removeItem('fleetguard_user');
    }
  }
}