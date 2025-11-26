// Configuración de la API del backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH_LOGIN: `${API_BASE_URL}/api/frontend/auth/login`,
  AUTH_LOGOUT: `${API_BASE_URL}/api/frontend/auth/logout`,
  
  // Vehicle endpoints
  VEHICLES_BASE: `${API_BASE_URL}/api/frontend/vehicles`,
  VEHICLE_BY_ID: (id: string) => `${API_BASE_URL}/api/frontend/vehicles/${id}`,
  VEHICLE_BY_PLATE: (plate: string) => `${API_BASE_URL}/api/frontend/vehicles/plate/${plate}`,
};

// Helper function para hacer llamadas HTTP
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Copiar headers existentes
  if (options.headers) {
    Object.entries(options.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers[key] = value;
      }
    });
  }

  // Construir URL completa si es relativa
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include', // CRITICAL: Enviar cookies de sesión en todas las peticiones
  };

  try {
    const response = await fetch(fullUrl, config);

    // Si es 401 o 403 y no es login, redirect a login (sesión expirada o no autenticado)
    // PERO solo si no estamos ya en la página de login (evitar loop infinito)
    if ((response.status === 401 || response.status === 403) && !url.includes('/auth/login')) {
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        localStorage.removeItem('fleetguard_user');
        window.location.href = '/login';
      }
      throw new Error('No autorizado - Por favor inicia sesión');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: 'UNKNOWN_ERROR',
        message: `Error ${response.status}: ${response.statusText}`,
      }));
      
      throw new Error(errorData.message || `HTTP error ${response.status}`);
    }

    // Si es un DELETE exitoso sin contenido
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error de conexión con el servidor');
  }
}

export { API_BASE_URL };
