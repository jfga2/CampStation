import {
  Waves,
  Wifi,
  PawPrint,
  UtensilsCrossed,
  Zap,
  Tag,
} from 'lucide-react';

/**
 * Mapea cada servicio a un icono de lucide (en lugar de emoji, que rompe la
 * coherencia visual y depende del sistema operativo).
 */
const ICONS = {
  Piscina: Waves,
  Wifi: Wifi,
  Mascotas: PawPrint,
  Restaurante: UtensilsCrossed,
  Electricidad: Zap,
};

export function ServiceIcon({ service, ...props }) {
  const Icon = ICONS[service] ?? Tag;
  return <Icon {...props} />;
}
