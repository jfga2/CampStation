import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

/**
 * Controles de paginación (página base 0). Se oculta si solo hay una página.
 *
 * @param {number} page         página actual (0-based)
 * @param {number} totalPages   total de páginas
 * @param {number} totalElements total de elementos (para el texto)
 * @param {(page:number)=>void} onChange  cambia de página
 * @param {string} label        nombre del recurso en plural (p. ej. "usuarios")
 */
const Pagination = ({ page, totalPages, totalElements, onChange, label = 'resultados' }) => {
  if (totalPages <= 1) {
    return (
      <p className="mt-4 text-center text-xs text-sand-400">
        {totalElements} {label}
      </p>
    );
  }

  return (
    <div className="mt-5 flex items-center justify-between gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 0}
      >
        <ChevronLeft size={15} /> Anterior
      </Button>
      <p className="text-xs text-sand-500">
        Página {page + 1} de {totalPages} · {totalElements} {label}
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages - 1}
      >
        Siguiente <ChevronRight size={15} />
      </Button>
    </div>
  );
};

export default Pagination;
