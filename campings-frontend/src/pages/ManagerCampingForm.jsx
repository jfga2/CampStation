import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { getManagerCamping, createCamping, updateCamping } from '../services/api';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { controlClass } from '../components/ui/Field';

const CAMPING_TYPES = [
  { value: '', label: '— Sin especificar —' },
  { value: 'BEACH', label: 'Playa' },
  { value: 'MOUNTAIN', label: 'Montaña' },
  { value: 'INLAND', label: 'Interior' },
  { value: 'RURAL', label: 'Rural' },
  { value: 'LAKE', label: 'Lago' },
  { value: 'RIVER', label: 'Río' },
  { value: 'ISLAND', label: 'Isla' },
];

const BOOKING_MODES = [
  { value: '', label: '— Sin especificar —' },
  { value: 'DIRECT', label: 'Reserva directa en la app' },
  { value: 'EXTERNAL_URL', label: 'Web externa' },
  { value: 'EMAIL', label: 'Por email' },
  { value: 'NONE', label: 'Sin reservas online' },
];

const EMPTY = {
  name: '', category: '', campingType: '', shortDescription: '', longDescription: '',
  email: '', phone: '', website: '', address: '', city: '', province: '', country: '',
  latitude: '', longitude: '', openingInfoText: '', bookingMode: '',
  externalBookingUrl: '', bookingEmail: '', active: true,
};

const ManagerCampingForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    getManagerCamping(id)
      .then(res => {
        const d = res.data;
        setForm({
          ...EMPTY,
          ...Object.fromEntries(Object.keys(EMPTY).map(k => [k, d[k] ?? EMPTY[k]])),
        });
      })
      .catch(() => setError('No se pudo cargar el camping'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    // Normaliza los tipos numéricos antes de enviar.
    const payload = {
      ...form,
      category: form.category === '' ? null : Number(form.category),
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
    };

    try {
      const res = isEdit
        ? await updateCamping(id, payload)
        : await createCamping(payload);
      navigate(`/manager/campings/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron guardar los cambios');
      setSaving(false);
    }
  };

  if (loading) return <PageSpinner />;

  const input = controlClass;
  const labelCls = 'mb-1.5 block text-sm font-medium text-sand-700';
  const sectionTitle = 'border-b border-sand-100 pb-2 font-display text-lg font-bold text-sand-900';
  const backTo = isEdit ? `/manager/campings/${id}` : '/manager';

  return (
    <div className="min-h-screen bg-sand-50">
      <header className="border-b border-sand-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-8 sm:px-6">
          <Link to={backTo} className="inline-flex items-center gap-1 text-sm text-sand-500 hover:text-brand-700">
            <ArrowLeft size={15} /> Volver
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-sand-900">
            {isEdit ? 'Editar camping' : 'Nuevo camping'}
          </h1>
          <p className="mt-1 text-sand-500">
            {isEdit ? 'Actualiza la información de tu camping' : 'Registra un nuevo camping en la plataforma'}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 pb-16 sm:px-6">
        <Card as="form" onSubmit={handleSubmit} className="space-y-8 p-8">
          {error && (
            <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {/* Información general */}
          <section className="space-y-4">
            <h2 className={sectionTitle}>Información general</h2>
            <div>
              <label className={labelCls}>Nombre del camping *</label>
              <input name="name" value={form.name} onChange={handleChange} required maxLength={150} className={input} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelCls}>Categoría (estrellas)</label>
                <select name="category" value={form.category} onChange={handleChange} className={input}>
                  <option value="">— Sin categoría —</option>
                  {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} estrella{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Tipo de entorno</label>
                <select name="campingType" value={form.campingType} onChange={handleChange} className={input}>
                  {CAMPING_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>Descripción corta</label>
              <input name="shortDescription" value={form.shortDescription} onChange={handleChange} maxLength={300} placeholder="Una frase que resuma tu camping" className={input} />
            </div>
            <div>
              <label className={labelCls}>Descripción larga</label>
              <textarea name="longDescription" value={form.longDescription} onChange={handleChange} rows={5} className={input} />
            </div>
            <div>
              <label className={labelCls}>Información de apertura</label>
              <input name="openingInfoText" value={form.openingInfoText} onChange={handleChange} maxLength={500} placeholder="Ej: Abierto de marzo a octubre" className={input} />
            </div>
          </section>

          {/* Ubicación */}
          <section className="space-y-4">
            <h2 className={sectionTitle}>Ubicación</h2>
            <div>
              <label className={labelCls}>Dirección</label>
              <input name="address" value={form.address} onChange={handleChange} maxLength={255} className={input} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className={labelCls}>Ciudad</label>
                <input name="city" value={form.city} onChange={handleChange} maxLength={100} className={input} />
              </div>
              <div>
                <label className={labelCls}>Provincia</label>
                <input name="province" value={form.province} onChange={handleChange} maxLength={100} className={input} />
              </div>
              <div>
                <label className={labelCls}>País</label>
                <input name="country" value={form.country} onChange={handleChange} maxLength={100} className={input} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelCls}>Latitud</label>
                <input name="latitude" value={form.latitude} onChange={handleChange} type="number" step="any" className={input} />
              </div>
              <div>
                <label className={labelCls}>Longitud</label>
                <input name="longitude" value={form.longitude} onChange={handleChange} type="number" step="any" className={input} />
              </div>
            </div>
          </section>

          {/* Contacto */}
          <section className="space-y-4">
            <h2 className={sectionTitle}>Contacto</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelCls}>Email</label>
                <input name="email" value={form.email} onChange={handleChange} type="email" maxLength={255} className={input} />
              </div>
              <div>
                <label className={labelCls}>Teléfono</label>
                <input name="phone" value={form.phone} onChange={handleChange} maxLength={30} className={input} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Sitio web</label>
              <input name="website" value={form.website} onChange={handleChange} maxLength={512} placeholder="https://..." className={input} />
            </div>
          </section>

          {/* Reservas */}
          <section className="space-y-4">
            <h2 className={sectionTitle}>Reservas</h2>
            <div>
              <label className={labelCls}>Modo de reserva</label>
              <select name="bookingMode" value={form.bookingMode} onChange={handleChange} className={input}>
                {BOOKING_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelCls}>URL de reservas externa</label>
                <input name="externalBookingUrl" value={form.externalBookingUrl} onChange={handleChange} maxLength={512} placeholder="https://..." className={input} />
              </div>
              <div>
                <label className={labelCls}>Email de reservas</label>
                <input name="bookingEmail" value={form.bookingEmail} onChange={handleChange} type="email" maxLength={255} className={input} />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-3 pt-2">
              <input name="active" type="checkbox" checked={form.active} onChange={handleChange} className="h-5 w-5 rounded border-sand-300 text-brand-600 focus:ring-brand-500" />
              <span className="text-sm text-sand-700">
                Camping publicado (visible en el listado público para los campistas)
              </span>
            </label>
          </section>

          <div className="flex justify-end gap-3 border-t border-sand-100 pt-2">
            <Button as={Link} to={backTo} variant="outline">Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Guardando…' : (isEdit ? 'Guardar cambios' : 'Crear camping')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ManagerCampingForm;
