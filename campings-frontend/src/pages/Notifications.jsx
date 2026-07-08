import { useState, useEffect } from 'react';
import { Bell, BellOff, Settings, Monitor, Smartphone, Trash2, Loader2, Plus } from 'lucide-react';
import {
  getMyNotifications, markNotificationRead,
  getNotificationPreferences, updateNotificationPreference,
  getPushDevices, registerPushDevice, removePushDevice,
} from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner } from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { cn } from '../lib/cn';

const platformInfo = {
  WEB: { label: 'Navegador web', Icon: Monitor },
  ANDROID: { label: 'Android', Icon: Smartphone },
  IOS: { label: 'iOS', Icon: Smartphone },
};

// Token estable para identificar este navegador como dispositivo push.
const getBrowserToken = () => {
  let token = localStorage.getItem('pushDeviceToken');
  if (!token) {
    token = 'web-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36));
    localStorage.setItem('pushDeviceToken', token);
  }
  return token;
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const [prefs, setPrefs] = useState([]);
  const [devices, setDevices] = useState([]);
  const [registering, setRegistering] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    getMyNotifications()
      .then(res => setNotifications(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
    getNotificationPreferences().then(res => setPrefs(res.data)).catch(() => {});
    getPushDevices().then(res => setDevices(res.data)).catch(() => {});
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, readAt: new Date().toISOString() } : n));
    } catch { /* ignore */ }
  };

  const togglePref = async (campingId, current) => {
    setSettingsError('');
    setPrefs(prev => prev.map(p => p.campingId === campingId ? { ...p, pushEnabled: !current } : p));
    try {
      await updateNotificationPreference(campingId, !current);
    } catch (err) {
      // Revierte si falla.
      setPrefs(prev => prev.map(p => p.campingId === campingId ? { ...p, pushEnabled: current } : p));
      setSettingsError(err.response?.data?.message || 'No se pudo actualizar la preferencia');
    }
  };

  const handleRegisterDevice = async () => {
    setSettingsError('');
    setRegistering(true);
    try {
      await registerPushDevice(getBrowserToken(), 'WEB');
      const res = await getPushDevices();
      setDevices(res.data);
    } catch (err) {
      setSettingsError(err.response?.data?.message || 'No se pudo registrar el dispositivo');
    } finally {
      setRegistering(false);
    }
  };

  const handleRemoveDevice = async (id) => {
    setSettingsError('');
    try {
      await removePushDevice(id);
      setDevices(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      setSettingsError(err.response?.data?.message || 'No se pudo eliminar el dispositivo');
    }
  };

  const unreadCount = notifications.filter(n => !n.readAt).length;

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader
        title="Notificaciones"
        subtitle={unreadCount > 0 ? `${unreadCount} sin leer` : 'Todas leídas'}
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Ajustes: preferencias por camping + dispositivos */}
        <div className="mb-6">
          <button
            onClick={() => setShowSettings(v => !v)}
            aria-expanded={showSettings}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition-colors',
              showSettings ? 'bg-brand-600 text-white' : 'bg-white text-sand-700 hover:bg-sand-100',
            )}
          >
            <Settings size={15} /> Ajustes de notificaciones
          </button>

          {showSettings && (
            <Card className="mt-3 space-y-6 p-5">
              {settingsError && (
                <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">
                  {settingsError}
                </div>
              )}

              <section>
                <h3 className="font-semibold text-sand-900">Notificaciones por camping</h3>
                <p className="mb-3 text-sm text-sand-500">
                  Silencia los avisos de los campings que no quieras recibir.
                </p>
                {prefs.length === 0 ? (
                  <p className="text-sm text-sand-400">
                    Aún no tienes campings relacionados. Reserva una estancia para gestionar sus avisos.
                  </p>
                ) : (
                  <ul className="divide-y divide-sand-100">
                    {prefs.map(p => (
                      <li key={p.campingId} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="text-sm font-medium text-sand-700">{p.campingName}</span>
                        <Button
                          variant={p.pushEnabled ? 'outline' : 'primary'}
                          size="sm"
                          onClick={() => togglePref(p.campingId, p.pushEnabled)}
                        >
                          {p.pushEnabled
                            ? <><BellOff size={14} /> Silenciar</>
                            : <><Bell size={14} /> Activar</>}
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="border-t border-sand-100 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-sand-900">Dispositivos</h3>
                    <p className="text-sm text-sand-500">Dispositivos donde recibirás notificaciones push.</p>
                  </div>
                  <Button size="sm" onClick={handleRegisterDevice} disabled={registering}>
                    {registering
                      ? <><Loader2 size={14} className="animate-spin" /> Registrando…</>
                      : <><Plus size={14} /> Este navegador</>}
                  </Button>
                </div>

                {devices.length === 0 ? (
                  <p className="mt-3 text-sm text-sand-400">No tienes dispositivos registrados.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-sand-100">
                    {devices.map(d => {
                      const info = platformInfo[d.platform] || platformInfo.WEB;
                      return (
                        <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                          <span className="inline-flex items-center gap-2 text-sm text-sand-700">
                            <info.Icon size={16} className="text-sand-400" />
                            {info.label}
                            {!d.active && <Badge variant="neutral">Inactivo</Badge>}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDevice(d.id)}
                            aria-label="Eliminar dispositivo"
                            className="text-sand-400 transition-colors hover:text-accent-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </Card>
          )}
        </div>

        {/* Lista de notificaciones */}
        {notifications.length === 0 ? (
          <EmptyState icon={Bell} title="No tienes notificaciones" />
        ) : (
          <div className="space-y-3">
            {notifications.map(notif => {
              const unreadItem = !notif.readAt;
              return (
                <div
                  key={notif.id}
                  onClick={() => unreadItem && handleMarkRead(notif.id)}
                  className={cn(
                    'cursor-pointer rounded-[var(--radius-card)] border bg-white p-5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]',
                    unreadItem ? 'border-l-4 border-l-brand-500 border-sand-200' : 'border-sand-200 opacity-75',
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <h3 className="font-semibold text-sand-900">{notif.title}</h3>
                        {unreadItem && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                      </div>
                      <p className="mb-2 text-sm font-medium text-brand-600">{notif.campingName}</p>
                      <p className="text-sm text-sand-600">{notif.body}</p>
                    </div>
                    {notif.sentAt && (
                      <p className="flex-shrink-0 text-xs text-sand-400">
                        {new Date(notif.sentAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
