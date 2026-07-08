import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, CircleCheck, XCircle, Ban, User, Calendar, Users, MessageSquare } from 'lucide-react';
import { getManagerReservations, confirmReservation, rejectReservation } from '../../services/api';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { cn } from '../../lib/cn';

const statusConfig = {
  REQUESTED: { label: 'Solicitada', variant: 'info', Icon: ClipboardList },
  CONFIRMED: { label: 'Confirmada', variant: 'success', Icon: CircleCheck },
  REJECTED: { label: 'Rechazada', variant: 'danger', Icon: XCircle },
  CANCELLED: { label: 'Cancelada', variant: 'neutral', Icon: Ban },
};

const FILTERS = [
  { key: 'ALL', label: 'Todas' },
  { key: 'REQUESTED', label: 'Pendientes' },
  { key: 'CONFIRMED', label: 'Confirmadas' },
  { key: 'REJECTED', label: 'Rechazadas' },
  { key: 'CANCELLED', label: 'Canceladas' },
];

const ReservationsTab = ({ campingId, onChange }) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('REQUESTED');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getManagerReservations(campingId, { size: 100 })
      .then(res => setReservations(res.data.content))
      .catch(() => setError('No se pudieron cargar las reservas'))
      .finally(() => setLoading(false));
  }, [campingId]);

  useEffect(load, [load]);

  const handleDecision = async (id, decision) => {
    setError(''); setBusyId(id);
    try {
      const res = decision === 'confirm'
        ? await confirmReservation(id)
        : await rejectReservation(id);
      setReservations(prev => prev.map(r => r.id === id ? res.data : r));
      if (onChange) onChange();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar la reserva');
    } finally { setBusyId(null); }
  };

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando reservas…</div>;

  const filtered = filter === 'ALL' ? reservations : reservations.filter(r => r.status === filter);
  const pendingCount = reservations.filter(r => r.status === 'REQUESTED').length;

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
            {f.key === 'REQUESTED' && pendingCount > 0 && (
              <span className={cn('ml-1.5 rounded-full px-1.5 text-xs', filter === f.key ? 'bg-white/25' : 'bg-amber-100 text-amber-700')}>{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sand-400">No hay reservas en esta categoría.</Card>
      ) : (
        filtered.map(r => {
          const st = statusConfig[r.status] || statusConfig.REQUESTED;
          return (
            <Card key={r.id} className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {r.serviceIcon && <span className="text-xl leading-none">{r.serviceIcon}</span>}
                    <h3 className="font-bold text-sand-900">{r.serviceName}</h3>
                    <Badge variant={st.variant}><st.Icon size={12} /> {st.label}</Badge>
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm text-sand-600">
                    <User size={14} /> {r.camperName} <span className="text-sand-400">· {r.camperEmail}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                    {r.requestedDatetime && (
                      <span className="inline-flex items-center gap-1"><Calendar size={14} /> {new Date(r.requestedDatetime).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    )}
                    <span className="inline-flex items-center gap-1"><Users size={14} /> {r.adultsCount} adulto{r.adultsCount !== 1 ? 's' : ''}{r.childrenCount > 0 ? `, ${r.childrenCount} niño${r.childrenCount !== 1 ? 's' : ''}` : ''}</span>
                  </div>
                  {r.message && <p className="mt-2 inline-flex items-center gap-1 text-sm italic text-sand-400"><MessageSquare size={14} /> {r.message}</p>}
                </div>
                {r.status === 'REQUESTED' && (
                  <div className="flex flex-shrink-0 gap-2">
                    <Button size="sm" onClick={() => handleDecision(r.id, 'confirm')} disabled={busyId === r.id}>Confirmar</Button>
                    <Button variant="dangerOutline" size="sm" onClick={() => handleDecision(r.id, 'reject')} disabled={busyId === r.id}>Rechazar</Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
};

export default ReservationsTab;
