import { useState, useEffect } from 'react';
import { Clock, CircleCheck, ClipboardList, XCircle, Tent, User, Calendar, Users, FileText } from 'lucide-react';
import { getManagerStays } from '../../services/api';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { cn } from '../../lib/cn';

const statusConfig = {
  PENDING: { label: 'Pendiente', variant: 'warning', Icon: Clock },
  ACTIVE: { label: 'Activa', variant: 'success', Icon: CircleCheck },
  FINISHED: { label: 'Finalizada', variant: 'neutral', Icon: ClipboardList },
  CANCELLED: { label: 'Cancelada', variant: 'danger', Icon: XCircle },
};

const sourceLabel = {
  APP: 'Reservada en la app',
  MANUAL: 'Alta manual',
  API: 'Sincronizada',
};

const FILTERS = [
  { key: 'ALL', label: 'Todas' },
  { key: 'PENDING', label: 'Pendientes' },
  { key: 'ACTIVE', label: 'Activas' },
  { key: 'FINISHED', label: 'Finalizadas' },
  { key: 'CANCELLED', label: 'Canceladas' },
];

const StaysTab = ({ campingId }) => {
  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    getManagerStays(campingId, { size: 100 })
      .then(res => { if (active) setStays(res.data.content); })
      .catch(() => { if (active) setError('No se pudieron cargar las estancias'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [campingId]);

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando estancias…</div>;

  const filtered = filter === 'ALL' ? stays : stays.filter(s => s.status === filter);
  const pendingCount = stays.filter(s => s.status === 'PENDING').length;

  return (
    <div className="space-y-4">
      {error && <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              filter === f.key ? 'bg-brand-600 text-white' : 'border border-sand-200 bg-white text-sand-600 hover:bg-sand-100',
            )}>
            {f.label}
            {f.key === 'PENDING' && pendingCount > 0 && (
              <span className={cn('ml-1.5 rounded-full px-1.5 text-xs', filter === f.key ? 'bg-white/25' : 'bg-amber-100 text-amber-700')}>{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sand-400">No hay estancias en esta categoría.</Card>
      ) : (
        filtered.map(s => {
          const st = statusConfig[s.status] || statusConfig.PENDING;
          return (
            <Card key={s.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Tent size={18} className="text-sand-400" />
                <h3 className="font-bold text-sand-900">{s.accommodationTypeLabel || 'Estancia'}</h3>
                <Badge variant={st.variant}><st.Icon size={12} /> {st.label}</Badge>
                {sourceLabel[s.linkedByMethod] && <Badge variant="brand">{sourceLabel[s.linkedByMethod]}</Badge>}
              </div>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-sand-600">
                <User size={14} /> {s.camperName} <span className="text-sand-400">· {s.camperEmail}</span>
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                <span className="inline-flex items-center gap-1"><Calendar size={14} /> {s.checkInDate}{s.checkOutDate ? ` → ${s.checkOutDate}` : ''}</span>
                <span className="inline-flex items-center gap-1"><Users size={14} /> {s.adultsCount} adulto{s.adultsCount !== 1 ? 's' : ''}{s.childrenCount > 0 ? `, ${s.childrenCount} niño${s.childrenCount !== 1 ? 's' : ''}` : ''}</span>
              </div>
              {s.notes && <p className="mt-2 inline-flex items-center gap-1 text-sm italic text-sand-400"><FileText size={14} /> {s.notes}</p>}
            </Card>
          );
        })
      )}
    </div>
  );
};

export default StaysTab;
