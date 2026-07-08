import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

/** Spinner en línea. */
export const Spinner = ({ className, size = 18 }) => (
  <Loader2 size={size} className={cn('animate-spin', className)} />
);

/** Spinner a pantalla completa (estado de carga de página). */
export const PageSpinner = () => (
  <div className="flex min-h-screen items-center justify-center bg-sand-50">
    <Loader2 size={36} className="animate-spin text-brand-500" />
  </div>
);

export default Spinner;
