import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Tent, Bell, Sparkles, Megaphone, ClipboardList, Ban, Images } from 'lucide-react';
import { getManagerCamping } from '../services/api';
import { PageSpinner } from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { cn } from '../lib/cn';
import ServicesTab from '../components/manager/ServicesTab';
import ActivitiesTab from '../components/manager/ActivitiesTab';
import NotificationsTab from '../components/manager/NotificationsTab';
import ReservationsTab from '../components/manager/ReservationsTab';
import StaysTab from '../components/manager/StaysTab';
import MediaTab from '../components/manager/MediaTab';

const TABS = [
  { key: 'stays', label: 'Estancias', Icon: Tent },
  { key: 'media', label: 'Imágenes', Icon: Images },
  { key: 'services', label: 'Servicios', Icon: Bell },
  { key: 'activities', label: 'Actividades', Icon: Sparkles },
  { key: 'notifications', label: 'Notificaciones', Icon: Megaphone },
  { key: 'reservations', label: 'Reservas', Icon: ClipboardList },
];

const ManagerCamping = () => {
  const { id } = useParams();
  const [camping, setCamping] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('stays');

  const loadCamping = () => {
    getManagerCamping(id)
      .then(res => setCamping(res.data))
      .catch(() => setError('No se pudo cargar el camping o no tienes acceso'))
      .finally(() => setLoading(false));
  };

  useEffect(loadCamping, [id]);

  if (loading) return <PageSpinner />;

  if (error || !camping) return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand-50 px-4 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-sand-400">
        <Ban size={26} strokeWidth={1.5} />
      </span>
      <p className="mb-4 text-sand-600">{error || 'Camping no encontrado'}</p>
      <Link to="/manager" className="font-medium text-brand-600 hover:underline">← Volver al panel</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-sand-50">
      <header className="border-b border-sand-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 pb-6 pt-8 sm:px-6">
          <Link to="/manager" className="inline-flex items-center gap-1 text-sm text-sand-500 hover:text-brand-700">
            <ArrowLeft size={15} /> Panel de gestión
          </Link>
          <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-3xl font-bold text-sand-900">{camping.name}</h1>
                <Badge variant={camping.active ? 'success' : 'neutral'}>{camping.active ? 'Publicado' : 'Oculto'}</Badge>
              </div>
              <p className="mt-1 text-sand-500">
                {[camping.city, camping.province].filter(Boolean).join(', ') || 'Sin ubicación'}
              </p>
            </div>
            <Button as={Link} to={`/manager/campings/${id}/edit`} variant="outline" size="sm">
              <Pencil size={15} /> Editar datos del camping
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Pestañas */}
        <div className="mb-6 flex gap-1 overflow-x-auto rounded-[var(--radius-card)] border border-sand-200 bg-white p-2 shadow-[var(--shadow-card)]">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={cn(
                'flex min-w-[120px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] px-4 py-2.5 text-sm font-medium transition-colors',
                tab === t.key ? 'bg-brand-600 text-white' : 'text-sand-600 hover:bg-sand-100',
              )}>
              <t.Icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        <div className="pb-16">
          {tab === 'stays' && <StaysTab campingId={id} />}
          {tab === 'media' && <MediaTab campingId={id} />}
          {tab === 'services' && <ServicesTab campingId={id} />}
          {tab === 'activities' && <ActivitiesTab campingId={id} />}
          {tab === 'notifications' && <NotificationsTab campingId={id} />}
          {tab === 'reservations' && <ReservationsTab campingId={id} onChange={loadCamping} />}
        </div>
      </div>
    </div>
  );
};

export default ManagerCamping;
