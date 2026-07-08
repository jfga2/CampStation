import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CircleCheck, ClipboardList, XCircle, Tent, Calendar, Users, FileText } from 'lucide-react';
import { getMyStays, cancelStay } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { cn } from '../lib/cn';

const statusConfig = {
  PENDING: { label: 'Pendiente', variant: 'warning', Icon: Clock },
  ACTIVE: { label: 'Activa', variant: 'success', Icon: CircleCheck },
  FINISHED: { label: 'Finalizada', variant: 'neutral', Icon: ClipboardList },
  CANCELLED: { label: 'Cancelada', variant: 'danger', Icon: XCircle },
};

const FILTERS = [
  { key: 'ALL', label: 'Todas' },
  { key: 'ACTIVE', label: 'Activas' },
  { key: 'PENDING', label: 'Pendientes' },
  { key: 'FINISHED', label: 'Finalizadas' },
];

const MyStays = () => {
  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getMyStays().then(res => { setStays(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('¿Seguro que quieres cancelar esta estancia?')) return;
    setBusyId(id);
    try {
      await cancelStay(id);
      setStays(prev => prev.map(s => s.id === id ? { ...s, status: 'CANCELLED' } : s));
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cancelar la estancia');
    } finally { setBusyId(null); }
  };

  const filtered = filter === 'ALL' ? stays : stays.filter(s => s.status === filter);

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader title="Mis estancias" subtitle="Historial de tus visitas a campings">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                filter === f.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-sand-100 text-sand-700 hover:bg-sand-200',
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
            icon={Tent}
            title={`No tienes estancias${filter !== 'ALL' ? ` ${statusConfig[filter]?.label.toLowerCase()}s` : ''}`}
            description="Explora campings y reserva tu próxima escapada."
            action={<Button as={Link} to="/">Explorar campings</Button>}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map(stay => {
              const st = statusConfig[stay.status] || statusConfig.PENDING;
              const canCancel = stay.status === 'PENDING' || stay.status === 'ACTIVE';
              return (
                <Card key={stay.id} hover className="p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <Link to={`/campings/${stay.campingId}`} className="font-display text-xl font-bold text-sand-900 transition-colors hover:text-brand-700">
                          {stay.campingName}
                        </Link>
                        <Badge variant={st.variant}><st.Icon size={12} /> {st.label}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                        {stay.accommodationTypeLabel && <span className="inline-flex items-center gap-1"><Tent size={14} /> {stay.accommodationTypeLabel}</span>}
                        <span className="inline-flex items-center gap-1"><Calendar size={14} /> {stay.checkInDate}{stay.checkOutDate ? ` → ${stay.checkOutDate}` : ''}</span>
                        <span className="inline-flex items-center gap-1"><Users size={14} /> {stay.adultsCount} adulto{stay.adultsCount > 1 ? 's' : ''}{stay.childrenCount > 0 ? `, ${stay.childrenCount} niño${stay.childrenCount > 1 ? 's' : ''}` : ''}</span>
                      </div>
                      {stay.notes && <p className="mt-2 inline-flex items-center gap-1 text-sm italic text-sand-400"><FileText size={14} /> {stay.notes}</p>}
                    </div>
                    {canCancel && (
                      <Button variant="dangerOutline" size="sm" onClick={() => handleCancel(stay.id)} disabled={busyId === stay.id}>
                        {busyId === stay.id ? 'Cancelando…' : 'Cancelar estancia'}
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

export default MyStays;
