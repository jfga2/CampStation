import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Tent, Clock, AlertCircle } from 'lucide-react';
import { getManagerCampings } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { cn } from '../lib/cn';

const ManagerDashboard = () => {
  const [campings, setCampings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getManagerCampings()
      .then(res => setCampings(res.data))
      .catch(() => setError('No se pudieron cargar tus campings'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  const totalPending = campings.reduce((sum, c) => sum + (c.pendingReservationsCount || 0), 0);

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader
        title="Panel de gestión"
        subtitle="Administra tus campings, servicios, actividades y reservas"
        actions={<Button as={Link} to="/manager/campings/new"><Plus size={16} /> Nuevo camping</Button>}
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {totalPending > 0 && (
          <div className="mb-6 flex items-center gap-2 rounded-[var(--radius-control)] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <Clock size={16} /> Tienes <strong>{totalPending}</strong> reserva{totalPending > 1 ? 's' : ''} de servicio pendiente{totalPending > 1 ? 's' : ''} de gestionar.
          </div>
        )}

        {campings.length === 0 ? (
          <EmptyState
            icon={Tent}
            title="Todavía no gestionas ningún camping"
            description="Crea tu primer camping para empezar a gestionarlo."
            action={<Button as={Link} to="/manager/campings/new"><Plus size={16} /> Crear camping</Button>}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {campings.map(c => (
              <Card key={c.id} hover className="flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-sand-900">{c.name}</h3>
                    <p className="text-sm text-sand-500">
                      {[c.city, c.province].filter(Boolean).join(', ') || 'Sin ubicación'}
                    </p>
                  </div>
                  <Badge variant={c.active ? 'success' : 'neutral'}>{c.active ? 'Publicado' : 'Oculto'}</Badge>
                </div>

                <div className="my-5 grid grid-cols-3 gap-2">
                  <div className="rounded-[var(--radius-control)] bg-sand-50 py-3 text-center">
                    <p className="text-xl font-bold text-sand-900">{c.servicesCount}</p>
                    <p className="text-[11px] text-sand-500">Servicios</p>
                  </div>
                  <div className="rounded-[var(--radius-control)] bg-sand-50 py-3 text-center">
                    <p className="text-xl font-bold text-sand-900">{c.activitiesCount}</p>
                    <p className="text-[11px] text-sand-500">Actividades</p>
                  </div>
                  <div className={cn('rounded-[var(--radius-control)] py-3 text-center', c.pendingReservationsCount > 0 ? 'bg-amber-50' : 'bg-sand-50')}>
                    <p className={cn('text-xl font-bold', c.pendingReservationsCount > 0 ? 'text-amber-600' : 'text-sand-900')}>
                      {c.pendingReservationsCount}
                    </p>
                    <p className="text-[11px] text-sand-500">Reservas pend.</p>
                  </div>
                </div>

                <div className="mt-auto flex gap-2">
                  <Button as={Link} to={`/manager/campings/${c.id}`} size="sm" className="flex-1">Gestionar</Button>
                  <Button as={Link} to={`/manager/campings/${c.id}/edit`} variant="outline" size="sm" className="flex-1">Editar datos</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;
