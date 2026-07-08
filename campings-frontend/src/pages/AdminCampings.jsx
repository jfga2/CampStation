import { useState, useEffect, useCallback } from 'react';
import { Search, Star, Bell, PartyPopper } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { controlClass } from '../components/ui/Field';
import Pagination from '../components/ui/Pagination';
import { cn } from '../lib/cn';
import { getAdminCampings, activateCamping, deactivateCamping } from '../services/api';

const PAGE_SIZE = 12;

const AdminCampings = () => {
  const [campings, setCampings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, size: PAGE_SIZE, sort: 'id' };
    if (search.trim()) params.search = search.trim();
    if (activeFilter) params.active = activeFilter === 'active';
    getAdminCampings(params)
      .then(res => {
        setCampings(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => setError('No se pudieron cargar los campings'))
      .finally(() => setLoading(false));
  }, [search, activeFilter, page]);

  // Al cambiar un filtro, vuelve a la primera página.
  useEffect(() => { setPage(0); }, [search, activeFilter]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleToggle = async (c) => {
    setBusyId(c.id);
    setError('');
    try {
      const res = c.active ? await deactivateCamping(c.id) : await activateCamping(c.id);
      setCampings(prev => prev.map(x => (x.id === c.id ? res.data : x)));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el camping');
    } finally {
      setBusyId(null);
    }
  };

  const smallControl = cn(controlClass, 'py-2 text-sm');

  return (
    <AdminLayout title="Campings" subtitle="Modera la visibilidad pública de los campings">
      {error && (
        <div className="mb-4 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>
      )}

      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre…" className={cn(smallControl, 'pl-9')} />
        </div>
        <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className={cn(smallControl, 'sm:w-48')}>
          <option value="">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
        </select>
      </Card>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={36} className="text-purple-600" /></div>
      ) : campings.length === 0 ? (
        <Card className="p-12 text-center text-sand-500">No hay campings que coincidan con la búsqueda.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {campings.map(c => (
            <Card key={c.id} className={cn('p-5', busyId === c.id && 'opacity-50')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-sand-900">
                    {c.name}
                    {c.category > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-sm font-medium text-sand-600">
                        <Star size={13} className="fill-amber-400 text-amber-400" /> {c.category}
                      </span>
                    )}
                  </h3>
                  <p className="text-sm text-sand-500">
                    {[c.city, c.province].filter(Boolean).join(', ') || 'Sin ubicación'}
                  </p>
                  <p className="mt-0.5 text-xs text-sand-400">{c.ownerEmail || 'Sin propietario'}</p>
                </div>
                <Badge variant={c.active ? 'success' : 'neutral'}>{c.active ? 'Activo' : 'Inactivo'}</Badge>
              </div>

              <div className="mt-4 flex items-center gap-4 text-sm text-sand-500">
                <span className="inline-flex items-center gap-1"><Bell size={14} /> {c.servicesCount} servicios</span>
                <span className="inline-flex items-center gap-1"><PartyPopper size={14} /> {c.activitiesCount} actividades</span>
              </div>

              <Button
                variant={c.active ? 'outline' : 'primary'}
                onClick={() => handleToggle(c)}
                disabled={busyId === c.id}
                className="mt-4 w-full"
              >
                {c.active ? 'Desactivar (ocultar)' : 'Activar (publicar)'}
              </Button>
            </Card>
          ))}
        </div>
      )}

      {!loading && campings.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          onChange={setPage}
          label="campings"
        />
      )}
    </AdminLayout>
  );
};

export default AdminCampings;
