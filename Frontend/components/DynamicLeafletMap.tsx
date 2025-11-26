'use client';

import dynamic from 'next/dynamic';
import { VehicleTracking } from '@/lib/models/tracking';
import { Card, CardContent } from '@/components/ui/card';

interface DynamicLeafletMapProps {
  vehicles: VehicleTracking[];
  selectedVehicle?: VehicleTracking | null;
  onVehicleSelect: (vehicle: VehicleTracking) => void;
}

// Importar dinámicamente el componente de Leaflet con SSR deshabilitado
const LeafletMapComponent = dynamic(
  () => import('./LeafletMapComponent').then(mod => ({ default: mod.LeafletMapComponent })),
  { 
    ssr: false,
    loading: () => (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-8 flex items-center justify-center" style={{ height: '600px' }}>
          <p className="text-gray-400">Cargando mapa...</p>
        </CardContent>
      </Card>
    )
  }
);

export function DynamicLeafletMap(props: DynamicLeafletMapProps) {
  return <LeafletMapComponent {...props} />;
}
