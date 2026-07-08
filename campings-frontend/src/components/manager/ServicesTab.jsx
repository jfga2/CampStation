import { useState, useEffect, useCallback } from 'react';
import {
  getManagerServices, getServiceCatalog,
  addCampingService, updateCampingService, deleteCampingService,
} from '../../services/api';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { controlClass } from '../ui/Field';
import { cn } from '../../lib/cn';

const EMPTY_ADD = { serviceCatalogId: '', customDescription: '', imageUrl: '', reservableFromApp: false, active: true };

const ServicesTab = ({ campingId }) => {
  const [services, setServices] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addForm, setAddForm] = useState(EMPTY_ADD);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([getManagerServices(campingId), getServiceCatalog()])
      .then(([svc, cat]) => { setServices(svc.data); setCatalog(cat.data); })
      .catch(() => setError('No se pudieron cargar los servicios'))
      .finally(() => setLoading(false));
  }, [campingId]);

  useEffect(load, [load]);

  const available = catalog.filter(c => !services.some(s => s.serviceCatalogId === c.id));

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await addCampingService(campingId, { ...addForm, serviceCatalogId: Number(addForm.serviceCatalogId) });
      setAddForm(EMPTY_ADD);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo añadir el servicio');
    } finally { setBusy(false); }
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setEditForm({
      serviceCatalogId: s.serviceCatalogId,
      customDescription: s.customDescription || '',
      imageUrl: s.imageUrl || '',
      reservableFromApp: s.reservableFromApp,
      active: s.active,
    });
  };

  const handleUpdate = async (id) => {
    setError(''); setBusy(true);
    try {
      await updateCampingService(campingId, id, editForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el servicio');
    } finally { setBusy(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este servicio del camping?')) return;
    setError('');
    try {
      await deleteCampingService(campingId, id);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el servicio');
    }
  };

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando servicios…</div>;

  const input = cn(controlClass, 'py-2 text-sm');
  const checkbox = 'h-4 w-4 rounded border-sand-300 text-brand-600 focus:ring-brand-500';
  const checkLabel = 'flex items-center gap-2 text-sm text-sand-700';

  return (
    <div className="space-y-4">
      {error && <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>}

      {/* Añadir servicio */}
      <Card as="form" onSubmit={handleAdd} className="p-5">
        <h3 className="mb-3 font-bold text-sand-900">Añadir un servicio</h3>
        {available.length === 0 ? (
          <p className="text-sm text-sand-400">Ya has añadido todos los servicios del catálogo.</p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <select value={addForm.serviceCatalogId} required
                onChange={e => setAddForm({ ...addForm, serviceCatalogId: e.target.value })} className={input}>
                <option value="">— Elige un servicio —</option>
                {available.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
              <input value={addForm.imageUrl} placeholder="URL de imagen (opcional)"
                onChange={e => setAddForm({ ...addForm, imageUrl: e.target.value })} className={input} />
            </div>
            <input value={addForm.customDescription} placeholder="Descripción personalizada (opcional)"
              onChange={e => setAddForm({ ...addForm, customDescription: e.target.value })} className={input} />
            <div className="flex flex-wrap items-center gap-4">
              <label className={checkLabel}>
                <input type="checkbox" checked={addForm.reservableFromApp}
                  onChange={e => setAddForm({ ...addForm, reservableFromApp: e.target.checked })} className={checkbox} />
                Reservable desde la app
              </label>
              <label className={checkLabel}>
                <input type="checkbox" checked={addForm.active}
                  onChange={e => setAddForm({ ...addForm, active: e.target.checked })} className={checkbox} />
                Activo
              </label>
              <Button type="submit" size="sm" disabled={busy} className="ml-auto">Añadir servicio</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Lista de servicios */}
      {services.length === 0 ? (
        <Card className="p-10 text-center text-sand-400">Este camping no ofrece ningún servicio todavía.</Card>
      ) : (
        services.map(s => (
          <Card key={s.id} className="p-5">
            {editingId === s.id ? (
              <div className="space-y-3">
                <p className="font-bold text-sand-900">{s.icon} {s.name}</p>
                <input value={editForm.imageUrl} placeholder="URL de imagen"
                  onChange={e => setEditForm({ ...editForm, imageUrl: e.target.value })} className={input} />
                <input value={editForm.customDescription} placeholder="Descripción personalizada"
                  onChange={e => setEditForm({ ...editForm, customDescription: e.target.value })} className={input} />
                <div className="flex flex-wrap items-center gap-4">
                  <label className={checkLabel}>
                    <input type="checkbox" checked={editForm.reservableFromApp}
                      onChange={e => setEditForm({ ...editForm, reservableFromApp: e.target.checked })} className={checkbox} />
                    Reservable desde la app
                  </label>
                  <label className={checkLabel}>
                    <input type="checkbox" checked={editForm.active}
                      onChange={e => setEditForm({ ...editForm, active: e.target.checked })} className={checkbox} />
                    Activo
                  </label>
                  <div className="ml-auto flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancelar</Button>
                    <Button size="sm" onClick={() => handleUpdate(s.id)} disabled={busy}>Guardar</Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl leading-none">{s.icon}</span>
                    <h3 className="font-bold text-sand-900">{s.name}</h3>
                    {!s.active && <Badge variant="neutral">Inactivo</Badge>}
                    {s.reservableFromApp && <Badge variant="brand">Reservable</Badge>}
                  </div>
                  {s.customDescription && <p className="mt-1 text-sm text-sand-500">{s.customDescription}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => startEdit(s)}>Editar</Button>
                  <Button variant="dangerOutline" size="sm" onClick={() => handleDelete(s.id)}>Eliminar</Button>
                </div>
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );
};

export default ServicesTab;
