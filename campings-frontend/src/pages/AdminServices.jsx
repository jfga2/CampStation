import { useState, useEffect } from 'react';
import { Plus, Wrench } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { controlClass } from '../components/ui/Field';
import { cn } from '../lib/cn';
import {
  getAdminServiceCatalog, createCatalogService, updateCatalogService,
  activateCatalogService, deactivateCatalogService,
} from '../services/api';

const emptyForm = { name: '', description: '', icon: '', active: true };

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    getAdminServiceCatalog()
      .then(res => setServices(res.data))
      .catch(() => setError('No se pudo cargar el catálogo'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError('');
  };

  const openEdit = (s) => {
    setForm({ name: s.name, description: s.description || '', icon: s.icon || '', active: s.active });
    setEditingId(s.id);
    setShowForm(true);
    setError('');
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const res = await updateCatalogService(editingId, form);
        setServices(prev => prev.map(x => (x.id === editingId ? res.data : x)));
      } else {
        const res = await createCatalogService(form);
        setServices(prev => [...prev, res.data]);
      }
      closeForm();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar el servicio');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (s) => {
    setBusyId(s.id);
    setError('');
    try {
      const res = s.active ? await deactivateCatalogService(s.id) : await activateCatalogService(s.id);
      setServices(prev => prev.map(x => (x.id === s.id ? res.data : x)));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el servicio');
    } finally {
      setBusyId(null);
    }
  };

  const input = cn(controlClass, 'py-2 text-sm');
  const labelCls = 'mb-1 block text-sm font-medium text-sand-700';

  return (
    <AdminLayout
      title="Catálogo de servicios"
      subtitle="Servicios globales que los gestores pueden ofrecer"
      actions={<Button onClick={openCreate}><Plus size={16} /> Nuevo servicio</Button>}
    >
      {error && (
        <div className="mb-4 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>
      )}

      {showForm && (
        <Card as="form" onSubmit={handleSubmit} className="mb-5 p-6">
          <h3 className="mb-4 font-display text-lg font-bold text-sand-900">
            {editingId ? 'Editar servicio' : 'Nuevo servicio'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Nombre *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
            </div>
            <div>
              <label className={labelCls}>Icono (emoji)</label>
              <input type="text" value={form.icon} maxLength={8} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="🏊" className={input} />
            </div>
            <div className="sm:col-span-3">
              <label className={labelCls}>Descripción</label>
              <textarea value={form.description} rows={2} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-sand-700">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-sand-300 text-brand-600 focus:ring-brand-500" />
            Activo
          </label>
          <div className="mt-5 flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
            <Button type="button" variant="outline" onClick={closeForm}>Cancelar</Button>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={36} className="text-purple-600" /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(s => (
            <Card key={s.id} className={cn('flex flex-col p-5', busyId === s.id && 'opacity-50')}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl leading-none">{s.icon || <Wrench size={22} className="text-sand-400" />}</span>
                  <h3 className="font-bold text-sand-900">{s.name}</h3>
                </div>
                <Badge variant={s.active ? 'success' : 'neutral'}>{s.active ? 'Activo' : 'Inactivo'}</Badge>
              </div>
              {s.description && <p className="mt-2 flex-1 text-sm text-sand-500">{s.description}</p>}
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(s)} className="flex-1">Editar</Button>
                <Button variant={s.active ? 'outline' : 'primary'} size="sm" onClick={() => handleToggle(s)} disabled={busyId === s.id} className="flex-1">
                  {s.active ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminServices;
