import { useState, useEffect, useCallback } from 'react';
import { Check, Send } from 'lucide-react';
import { getManagerNotifications, createNotification } from '../../services/api';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { controlClass } from '../ui/Field';
import { cn } from '../../lib/cn';

const TARGETS = [
  { value: 'CURRENT_GUESTS', label: 'Campistas con estancia activa' },
  { value: 'ALL_PAST_GUESTS', label: 'Todos los campistas del camping' },
  { value: 'SELECTED_USERS', label: 'Usuarios concretos (por ID)' },
];

const targetLabel = (v) => TARGETS.find(t => t.value === v)?.label || v;

const EMPTY = { title: '', body: '', targetType: 'CURRENT_GUESTS', userIdsText: '' };

const NotificationsTab = ({ campingId }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getManagerNotifications(campingId)
      .then(res => setNotifications(res.data))
      .catch(() => setError('No se pudieron cargar las notificaciones'))
      .finally(() => setLoading(false));
  }, [campingId]);

  useEffect(load, [load]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setBusy(true);

    const payload = { title: form.title, body: form.body, targetType: form.targetType };
    if (form.targetType === 'SELECTED_USERS') {
      payload.userIds = form.userIdsText
        .split(',')
        .map(s => Number(s.trim()))
        .filter(n => Number.isInteger(n) && n > 0);
    }

    try {
      const res = await createNotification(campingId, payload);
      setForm(EMPTY);
      setSuccess(`Notificación enviada a ${res.data.recipientCount} destinatario(s).`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo enviar la notificación');
    } finally { setBusy(false); }
  };

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando notificaciones…</div>;

  const input = cn(controlClass, 'py-2 text-sm');
  const labelCls = 'mb-1 block text-xs font-medium text-sand-500';

  return (
    <div className="space-y-4">
      {error && <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>}
      {success && <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-green-200 bg-green-50 p-3 text-sm text-green-700"><Check size={16} /> {success}</div>}

      {/* Nueva notificación */}
      <Card as="form" onSubmit={handleSubmit} className="space-y-3 p-5">
        <h3 className="font-bold text-sand-900">Enviar una notificación</h3>
        <div>
          <label className={labelCls}>Título *</label>
          <input name="title" value={form.title} onChange={handleChange} required maxLength={200} className={input} />
        </div>
        <div>
          <label className={labelCls}>Mensaje *</label>
          <textarea name="body" value={form.body} onChange={handleChange} required rows={4} className={input} />
        </div>
        <div>
          <label className={labelCls}>Destinatarios</label>
          <select name="targetType" value={form.targetType} onChange={handleChange} className={input}>
            {TARGETS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        {form.targetType === 'SELECTED_USERS' && (
          <div>
            <label className={labelCls}>IDs de usuario (separados por comas)</label>
            <input name="userIdsText" value={form.userIdsText} onChange={handleChange} placeholder="Ej: 100, 105, 112" className={input} />
          </div>
        )}
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={busy}><Send size={15} /> {busy ? 'Enviando…' : 'Enviar notificación'}</Button>
        </div>
      </Card>

      {/* Historial */}
      <h3 className="pt-2 font-bold text-sand-900">Historial de envíos</h3>
      {notifications.length === 0 ? (
        <Card className="p-10 text-center text-sand-400">Todavía no has enviado ninguna notificación.</Card>
      ) : (
        notifications.map(n => (
          <Card key={n.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-bold text-sand-900">{n.title}</h4>
              <span className="whitespace-nowrap text-xs text-sand-400">
                {n.sentAt ? new Date(n.sentAt).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) : ''}
              </span>
            </div>
            <p className="mt-1 whitespace-pre-line text-sm text-sand-500">{n.body}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-sand-400">
              <Badge variant="neutral">{targetLabel(n.targetType)}</Badge>
              <span className="inline-flex items-center gap-1"><Send size={12} /> {n.recipientCount} destinatario(s)</span>
            </div>
          </Card>
        ))
      )}
    </div>
  );
};

export default NotificationsTab;
