import { cn } from '../../lib/cn';

/**
 * Estado vacío con icono de lucide (no emoji). `icon` es un componente de
 * lucide; `action` un nodo opcional (enlace/botón).
 */
const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div
    className={cn(
      'flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-sand-300 bg-white px-6 py-16 text-center',
      className,
    )}
  >
    {Icon && (
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-sand-400">
        <Icon size={26} strokeWidth={1.5} />
      </span>
    )}
    <p className="text-lg font-medium text-sand-800">{title}</p>
    {description && <p className="mt-1 max-w-sm text-sm text-sand-500">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
