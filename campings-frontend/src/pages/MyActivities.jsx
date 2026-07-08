import { useState, useEffect } from 'react';
import { Target, Calendar, MapPin } from 'lucide-react';
import { getMyActivities, cancelActivityRegistration } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';

const MyActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyActivities().then(res => { setActivities(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleCancel = async (activityId) => {
    if (!confirm('¿Estás seguro de que quieres cancelar tu inscripción?')) return;
    try {
      await cancelActivityRegistration(activityId);
      setActivities(prev => prev.filter(a => a.id !== activityId));
    } catch { alert('Error al cancelar la inscripción'); }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader title="Mis actividades" subtitle="Actividades en las que te has inscrito" />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {activities.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No estás inscrito en ninguna actividad"
            description="Explora los campings para descubrir actividades disponibles."
          />
        ) : (
          <div className="space-y-4">
            {activities.map(act => (
              <Card key={act.id} hover className="p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex-1">
                    <h3 className="font-display text-lg font-bold text-sand-900">{act.title}</h3>
                    <p className="text-sm font-medium text-brand-600">{act.campingName}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                      {act.startsAt && <span className="inline-flex items-center gap-1"><Calendar size={14} /> {new Date(act.startsAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
                      {act.location && <span className="inline-flex items-center gap-1"><MapPin size={14} /> {act.location}</span>}
                      {act.isPaid && act.price && <span className="font-semibold text-sand-700">{act.price}€</span>}
                    </div>
                    {act.description && <p className="mt-2 line-clamp-2 text-sm text-sand-500">{act.description}</p>}
                  </div>
                  <div className="flex-shrink-0">
                    {act.isCancelled ? (
                      <Badge variant="danger">Cancelada</Badge>
                    ) : (
                      <Button variant="dangerOutline" size="sm" onClick={() => handleCancel(act.id)}>
                        Cancelar inscripción
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyActivities;
