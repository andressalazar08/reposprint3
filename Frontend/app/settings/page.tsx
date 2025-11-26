'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Save, User, Bell, Shield, Database } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { SideBar } from '@/components/SideBar';
import { useState } from 'react';
import { useAuth } from '@/lib/auth/context';

export default function SettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('profile');

  return (
    <div className="min-h-screen bg-gray-950">
      <NavBar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <SideBar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="lg:ml-64 pt-16">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Configuración</h1>
              <p className="text-gray-400">Administra la configuración del sistema</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Settings Menu */}
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-white mb-4">Categorías</h2>
              
              <Button 
                variant={selectedCategory === 'profile' ? 'secondary' : 'outline'}
                className="w-full justify-start"
                onClick={() => setSelectedCategory('profile')}
              >
                <User className="h-4 w-4 mr-2" />
                Perfil de Usuario
              </Button>
              
              <Button 
                variant={selectedCategory === 'notifications' ? 'secondary' : 'outline'}
                className="w-full justify-start"
                onClick={() => setSelectedCategory('notifications')}
              >
                <Bell className="h-4 w-4 mr-2" />
                Notificaciones
              </Button>
              
              <Button 
                variant={selectedCategory === 'security' ? 'secondary' : 'outline'}
                className="w-full justify-start"
                onClick={() => setSelectedCategory('security')}
              >
                <Shield className="h-4 w-4 mr-2" />
                Seguridad
              </Button>
              
              <Button 
                variant={selectedCategory === 'system' ? 'secondary' : 'outline'}
                className="w-full justify-start"
                onClick={() => setSelectedCategory('system')}
              >
                <Database className="h-4 w-4 mr-2" />
                Sistema
              </Button>
            </div>

            {/* Settings Content */}
            <div className="lg:col-span-2 space-y-6">
              {selectedCategory === 'profile' && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-white">
                      <User className="h-5 w-5" />
                      <span>Perfil de Usuario</span>
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      Administra tu información personal y preferencias de la cuenta
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-white">Nombre Completo</Label>
                        <Input 
                          id="name" 
                          placeholder="Tu nombre completo" 
                          defaultValue={user?.name || ''}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-white">Correo Electrónico</Label>
                        <Input 
                          id="email" 
                          type="email" 
                          placeholder="tu@email.com" 
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-white">Usuario</Label>
                      <Input 
                        id="username" 
                        value={user?.username || ''} 
                        disabled 
                        className="bg-gray-800 border-gray-700 text-gray-400 opacity-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="role" className="text-white">Rol del Usuario</Label>
                      <Input 
                        id="role" 
                        value={user?.role || ''} 
                        disabled 
                        className="bg-gray-800 border-gray-700 text-gray-400 opacity-50"
                      />
                    </div>
                    
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Cambios
                    </Button>
                  </CardContent>
                </Card>
              )}

              {selectedCategory === 'notifications' && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-white">
                      <Bell className="h-5 w-5" />
                      <span>Notificaciones</span>
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      Configura tus preferencias de notificaciones
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-white">Alertas de Velocidad</Label>
                        <p className="text-sm text-gray-400">
                          Recibe notificaciones cuando un vehículo exceda el límite de velocidad
                        </p>
                      </div>
                      <Switch />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-white">Mantenimiento</Label>
                        <p className="text-sm text-gray-400">
                          Notificaciones sobre mantenimiento programado
                        </p>
                      </div>
                      <Switch />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-white">Ubicación</Label>
                        <p className="text-sm text-gray-400">
                          Alertas de ubicación de vehículos
                        </p>
                      </div>
                      <Switch />
                    </div>

                    <Button className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Preferencias
                    </Button>
                  </CardContent>
                </Card>
              )}

              {selectedCategory === 'security' && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-white">
                      <Shield className="h-5 w-5" />
                      <span>Seguridad</span>
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      Administra la seguridad de tu cuenta
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password" className="text-white">Contraseña Actual</Label>
                      <Input 
                        id="current-password" 
                        type="password" 
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password" className="text-white">Nueva Contraseña</Label>
                      <Input 
                        id="new-password" 
                        type="password" 
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm-password" className="text-white">Confirmar Nueva Contraseña</Label>
                      <Input 
                        id="confirm-password" 
                        type="password" 
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>

                    <Button className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      Cambiar Contraseña
                    </Button>
                  </CardContent>
                </Card>
              )}

              {selectedCategory === 'system' && (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-white">
                      <Database className="h-5 w-5" />
                      <span>Sistema</span>
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                      Configuración del sistema y preferencias generales
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-white">Modo Oscuro</Label>
                        <p className="text-sm text-gray-400">
                          Interfaz en modo oscuro
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-white">Auto-actualización</Label>
                        <p className="text-sm text-gray-400">
                          Actualizar datos automáticamente cada 30 segundos
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="language" className="text-white">Idioma</Label>
                      <Input 
                        id="language" 
                        value="Español" 
                        disabled 
                        className="bg-gray-800 border-gray-700 text-gray-400"
                      />
                    </div>

                    <Button className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      Guardar Configuración
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
