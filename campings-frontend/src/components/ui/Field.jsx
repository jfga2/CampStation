import { cn } from '../../lib/cn';

/** Clases compartidas para inputs / selects / textareas de la marca. */
export const controlClass =
  'w-full rounded-[var(--radius-control)] border border-sand-300 bg-white px-3.5 py-2.5 text-sand-900 ' +
  'placeholder:text-sand-400 transition-colors ' +
  'focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 ' +
  'disabled:cursor-not-allowed disabled:border-sand-200 disabled:bg-sand-100 disabled:text-sand-500';

/** Campo con etiqueta. Envuelve cualquier control (input/select/textarea). */
const Field = ({ label, htmlFor, className, children }) => (
  <div className={className}>
    {label && (
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm font-medium text-sand-700"
      >
        {label}
      </label>
    )}
    {children}
  </div>
);

/** Input controlado con las clases de marca ya aplicadas. */
export const Input = ({ className, ...props }) => (
  <input className={cn(controlClass, className)} {...props} />
);

export default Field;
