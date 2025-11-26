'use client';

import dynamic from 'next/dynamic';
import { LocationHistory } from '@/lib/models/tracking';
import { Card, CardContent } from '@/components/ui/card';

interface DynamicHistoryMapProps {
  history: LocationHistory[];
  selectedHistory?: LocationHistory | null;
}

// Importar dinámicamente el componente de Leaflet con SSR deshabilitado
const LeafletHistoryMap = dynamic(
  () => import('./LeafletHistoryMap').then(mod => ({ default: mod.LeafletHistoryMap })),
  { 
    ssr: false,
    loading: () => (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-8 flex items-center justify-center" style={{ height: '500px' }}>
          <p className="text-gray-400">Cargando mapa...</p>
        </CardContent>
      </Card>
    )
  }
);

export function DynamicHistoryMap(props: DynamicHistoryMapProps) {
  return <LeafletHistoryMap {...props} />;
}
