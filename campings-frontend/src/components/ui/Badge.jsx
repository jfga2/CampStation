import { cn } from '../../lib/cn';

/**
 * Etiqueta de estado. El verde queda reservado a semántica de éxito
 * (Activa/Confirmada); ver decisión de marca [[brand-palette]].
 *
 * variant: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'
 */
const VARIANTS = {
  neutral: 'bg-sand-100 text-sand-600',
  brand: 'bg-brand-50 text-brand-700',
  info: 'bg-brand-50 text-brand-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-accent-500/10 text-accent-600',
};

const Badge = ({ variant = 'neutral', className, children }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
      VARIANTS[variant],
      className,
    )}
  >
    {children}
  </span>
);

export default Badge;
