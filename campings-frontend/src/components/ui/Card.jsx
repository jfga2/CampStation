import { cn } from '../../lib/cn';

/**
 * Superficie blanca de la marca. `hover` añade la elevación deliberada
 * (2px + sombra), reutilizada en listados.
 */
const Card = ({ as, className, hover = false, children, ...props }) => {
  const Comp = as || 'div';
  return (
    <Comp
      className={cn(
        'rounded-[var(--radius-card)] border border-sand-200 bg-white shadow-[var(--shadow-card)]',
        hover &&
          'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
};

export default Card;
