import { useState, useEffect, useCallback } from 'react';
import { Plus, Calendar, MapPin, Users } from 'lucide-react';
import {
  getManagerActivities, createActivity, updateActivity, cancelActivity,
} from '../../services/api';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { controlClass } from '../ui/Field';
import { cn } from '../../lib/cn';

const EMPTY = {
  title: '', startsAt: '', endsAt: '', location: '', description: '', imageUrl: '',
  requiresRegistration: false, paid: false, price: '', capacity: '',
};

const fmtDate = (iso) => iso
  ? new Date(iso).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })
  : '';

const ActivitiesTab = ({ campingId }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getManagerActivities(campingId)
      .then(res => setActivities(res.data))
      .catch(() => setError('No se pudieron cargar las actividades'))
      .finally(() => setLoading(false));
  }, [campingId]);

  useEffect(load, [load]);

  const openCreate = () => {
    setForm(EMPTY); setEditingId(null); setFormOpen(true); setError('');
  };

  const openEdit = (a) => {
    setForm({
      title: a.title || '',
      startsAt: a.startsAt ? a.startsAt.slice(0, 16) : '',
      endsAt: a.endsAt ? a.endsAt.slice(0, 16) : '',
      location: a.location || '',
      description: a.description || '',
      imageUrl: a.imageUrl || '',
      requiresRegistration: Boolean(a.requiresRegistration),
      paid: Boolean(a.paid ?? a.isPaid),
      price: a.price ?? '',
      capacity: a.capacity ?? '',
    });
    setEditingId(a.id); setFormOpen(true); setError('');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    const payload = {
      title: form.title,
      startsAt: form.startsAt,
      endsAt: form.endsAt || null,
      location: form.location,
      description: form.description,
      imageUrl: form.imageUrl,
      requiresRegistration: form.requiresRegistration,
      paid: form.paid,
      price: form.paid && form.price !== '' ? Number(form.price) : null,
      capacity: form.capacity === '' ? null : Number(form.capacity),
    };
    try {
      if (editingId) await updateActivity(campingId, editingId, payload);
      else await createActivity(campingId, payload);
      setFormOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar la actividad');
    } finally { setBusy(false); }
  };

  const handleCancel = async (id) => {
    if (!confirm('¿Cancelar esta actividad? Los campistas inscritos la verán como cancelada.')) return;
    setError('');
    try {
      await cancelActivity(campingId, id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cancelar la actividad');
    }
  };

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando actividades…</div>;

  const input = cn(controlClass, 'py-2 text-sm');
  const labelCls = 'mb-1 block text-xs font-medium text-sand-500';

  return (
    <div className="space-y-4">
      {error && <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>}

      {!formOpen && (
        <div className="flex justify-end">
          <Button size="sm" onClick={openCreate}><Plus size={16} /> Nueva actividad</Button>
        </div>
      )}

      {/* Formulario */}
      {formOpen && (
        <Card as="form" onSubmit={handleSubmit} className="space-y-3 p-5">
          <h3 className="font-bold text-sand-900">{editingId ? 'Editar actividad' : 'Nueva actividad'}</h3>
          <div>
            <label className={labelCls}>Título *</label>
            <input name="title" value={form.title} onChange={handleChange} required maxLength={200} className={input} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className={labelCls}>Inicio *</label>
              <input name="startsAt" value={form.startsAt} onChange={handleChange} type="datetime-local" required className={input} />
            </div>
            <div>
              <label className={labelCls}>Fin</label>
              <input name="endsAt" value={form.endsAt} onChange={handleChange} type="datetime-local" className={input} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Lugar</label>
            <input name="location" value={form.location} onChange={handleChange} maxLength={200} className={input} />
          </div>
          <div>
            <label className={labelCls}>Descripción</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={input} />
          </div>
          <div>
            <label className={labelCls}>URL de imagen</label>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} maxLength={512} className={input} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className={labelCls}>Aforo (plazas)</label>
              <input name="capacity" value={form.capacity} onChange={handleChange} type="number" min={0} placeholder="Sin límite" className={input} />
            </div>
            <div>
              <label className={labelCls}>Precio (€)</label>
              <input name="price" value={form.price} onChange={handleChange} type="number" min={0} step="0.01" disabled={!form.paid} className={input} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-sand-700">
              <input name="requiresRegistration" type="checkbox" checked={form.requiresRegistration} onChange={handleChange} className="h-4 w-4 rounded border-sand-300 text-brand-600 focus:ring-brand-500" />
              Requiere inscripción
            </label>
            <label className="flex items-center gap-2 text-sm text-sand-700">
              <input name="paid" type="checkbox" checked={form.paid} onChange={handleChange} className="h-4 w-4 rounded border-sand-300 text-brand-600 focus:ring-brand-500" />
              Actividad de pago
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button type="submit" size="sm" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</Button>
          </div>
        </Card>
      )}

      {/* Lista */}
      {activities.length === 0 ? (
        <Card className="p-10 text-center text-sand-400">No hay actividades programadas.</Card>
      ) : (
        activities.map(a => {
          // El nombre JSON de los boolean depende de Lombok/Jackson; aceptamos ambos.
          const cancelled = a.cancelled ?? a.isCancelled;
          const paid = a.paid ?? a.isPaid;
          return (
            <Card key={a.id} className={cn('p-5', cancelled && 'opacity-75')}>
              <div className="flex flex-col gap-3 md:flex-row md:items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-sand-900">{a.title}</h3>
                    {cancelled && <Badge variant="danger">Cancelada</Badge>}
                    {paid && <Badge variant="warning">{a.price}€</Badge>}
                    {a.requiresRegistration && <Badge variant="brand">Con inscripción</Badge>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sand-500">
                    <span className="inline-flex items-center gap-1"><Calendar size={14} /> {fmtDate(a.startsAt)}{a.endsAt ? ` – ${fmtDate(a.endsAt)}` : ''}</span>
                    {a.location && <span className="inline-flex items-center gap-1"><MapPin size={14} /> {a.location}</span>}
                    {a.capacity != null && <span className="inline-flex items-center gap-1"><Users size={14} /> {a.registeredCount}/{a.capacity} plazas</span>}
                  </div>
                  {a.description && <p className="mt-2 text-sm text-sand-500">{a.description}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(a)}>Editar</Button>
                  {!cancelled && <Button variant="dangerOutline" size="sm" onClick={() => handleCancel(a.id)}>Cancelar</Button>}
                </div>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
};

export default ActivitiesTab;
