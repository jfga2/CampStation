import { cn } from '../../lib/cn';

/** Bloque de carga con shimmer (clase .skeleton definida en index.css). */
const Skeleton = ({ className }) => (
  <div className={cn('skeleton rounded-[var(--radius-control)]', className)} />
);

export default Skeleton;
