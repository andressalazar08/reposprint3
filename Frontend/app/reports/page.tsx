'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Download, Calendar, TrendingUp } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { SideBar } from '@/components/SideBar';
import { useState } from 'react';
import { useAuth } from '@/lib/auth/context';

export default function ReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950">
      <NavBar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <SideBar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="lg:ml-64 pt-16">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Reportes</h1>
              <p className="text-gray-400">Análisis y reportes de la gestión de flota</p>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" />
              Exportar Datos
            </Button>
          </div>

          {/* Statistics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">Eficiencia de Flota</CardTitle>
                <TrendingUp className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">87.5%</div>
                <p className="text-xs text-gray-400">
                  +2.3% desde el mes pasado
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">Viajes Completados</CardTitle>
                <BarChart3 className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">1,247</div>
                <p className="text-xs text-gray-400">
                  +15% desde el mes pasado
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">Tiempo Promedio</CardTitle>
                <Calendar className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">45m</div>
                <p className="text-xs text-gray-400">
                  -5m desde el mes pasado
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Report Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Reportes de Vehículos</CardTitle>
                <CardDescription className="text-gray-400">
                  Análisis detallado del rendimiento y uso de vehículos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Utilización de Vehículos
                </Button>
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Mantenimiento Programado
                </Button>
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Costos Operativos
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Reportes de Operaciones</CardTitle>
                <CardDescription className="text-gray-400">
                  Métricas de rendimiento y eficiencia operativa
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <Calendar className="h-4 w-4 mr-2" />
                  Rutas y Viajes
                </Button>
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Rendimiento de Conductores
                </Button>
                <Button variant="outline" className="w-full justify-start border-gray-700 text-white hover:bg-gray-800">
                  <Download className="h-4 w-4 mr-2" />
                  Consumo de Combustible
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Coming Soon Notice */}
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="py-8">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-600 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Reportes Detallados en Desarrollo</h3>
                <p className="text-gray-400">
                  Los reportes interactivos con gráficos y análisis detallados estarán disponibles próximamente.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
