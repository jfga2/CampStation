import { cn } from '../../lib/cn';

/**
 * Botón de marca con variantes. Sin gradientes ni "glow" de color:
 * fondo plano, transición corta y deliberada (150ms), foco visible WCAG.
 *
 * variant: 'primary' | 'accent' | 'ghost' | 'outline'
 * size:    'sm' | 'md' | 'lg'
 */
const VARIANTS = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm',
  accent:
    'bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-600 shadow-sm',
  outline:
    'border border-sand-300 bg-white text-sand-800 hover:bg-sand-100 hover:border-sand-400',
  dangerOutline:
    'border border-accent-500/40 bg-white text-accent-600 hover:bg-accent-500/10 hover:border-accent-500/60',
  ghost:
    'text-sand-700 hover:bg-sand-100',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

const Button = ({
  as,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const Comp = as || 'button';
  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--radius-control)] font-medium',
        'transition-colors duration-150 ease-out select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-sand-50',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
};

export default Button;
