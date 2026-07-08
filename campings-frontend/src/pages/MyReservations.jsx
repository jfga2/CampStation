import { useState, useEffect } from 'react';
import { ClipboardList, CircleCheck, XCircle, Ban, Calendar, Users, MessageSquare, Bell } from 'lucide-react';
import { getMyReservations, cancelServiceReservation } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { cn } from '../lib/cn';

const statusConfig = {
  REQUESTED: { label: 'Solicitada', variant: 'info', Icon: ClipboardList },
  CONFIRMED: { label: 'Confirmada', variant: 'success', Icon: CircleCheck },
  REJECTED: { label: 'Rechazada', variant: 'danger', Icon: XCircle },
  CANCELLED: { label: 'Cancelada', variant: 'neutral', Icon: Ban },
};

const FILTERS = [
  { key: 'ALL', label: 'Todas' },
  { key: 'REQUESTED', label: 'Solicitadas' },
  { key: 'CONFIRMED', label: 'Confirmadas' },
  { key: 'CANCELLED', label: 'Canceladas' },
];

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    getMyReservations()
      .then(res => { setReservations(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('¿Estás seguro de que quieres cancelar esta reserva?')) return;
    try {
      await cancelServiceReservation(id);
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'CANCELLED' } : r));
    } catch { alert('Error al cancelar la reserva'); }
  };

  const filtered = filter === 'ALL' ? reservations : reservations.filter(r => r.status === filter);

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader title="Mis reservas de servicios" subtitle="Historial de servicios que has reservado">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                filter === f.key ? 'bg-brand-600 text-white' : 'bg-sand-100 text-sand-700 hover:bg-sand-200',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No tienes reservas de servicios"
            description="Puedes reservar servicios desde el detalle de un camping."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map(res => {
              const st = statusConfig[res.status] || statusConfig.REQUESTED;
              const canCancel = res.status === 'REQUESTED' || res.status === 'CONFIRMED';
              return (
                <Card key={res.id} hover className="p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        {res.serviceIcon && <span className="text-xl leading-none">{res.serviceIcon}</span>}
                        <h3 className="font-display text-lg font-bold text-sand-900">{res.serviceName}</h3>
                        <Badge variant={st.variant}><st.Icon size={12} /> {st.label}</Badge>
                      </div>
                      <p className="mb-2 text-sm font-medium text-brand-600">{res.campingName}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                        {res.requestedDatetime && (
                          <span className="inline-flex items-center gap-1"><Calendar size={14} /> {new Date(res.requestedDatetime).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        )}
                        <span className="inline-flex items-center gap-1"><Users size={14} /> {res.adultsCount} adulto{res.adultsCount > 1 ? 's' : ''}{res.childrenCount > 0 ? `, ${res.childrenCount} niño${res.childrenCount > 1 ? 's' : ''}` : ''}</span>
                      </div>
                      {res.message && <p className="mt-2 inline-flex items-center gap-1 text-sm italic text-sand-400"><MessageSquare size={14} /> {res.message}</p>}
                    </div>
                    {canCancel && (
                      <Button variant="dangerOutline" size="sm" onClick={() => handleCancel(res.id)}>
                        Cancelar reserva
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReservations;
