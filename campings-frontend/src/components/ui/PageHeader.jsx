import { cn } from '../../lib/cn';

/**
 * Cabecera de página interior. Sustituye al banner con gradiente azul:
 * fondo blanco, regla inferior, titular display y acciones a la derecha.
 * `children` se renderiza bajo el título (p. ej. filtros).
 */
const PageHeader = ({ title, subtitle, actions, children, className }) => (
  <header className={cn('border-b border-sand-200 bg-white', className)}>
    <div className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-sand-900">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sand-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </div>
  </header>
);

export default PageHeader;
