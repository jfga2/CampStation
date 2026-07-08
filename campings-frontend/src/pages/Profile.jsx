import { useState, useEffect } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import { getProfile, updateProfile } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { PageSpinner, Spinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Field, { Input } from '../components/ui/Field';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const res = await getProfile();
      setProfile(res.data);
      setFormData(res.data);
    } catch { setError('Error al cargar el perfil'); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true); setMessage(''); setError('');
    try {
      const res = await updateProfile({
        firstName: formData.firstName, lastName: formData.lastName,
        phone: formData.phone, birthDate: formData.birthDate, avatarUrl: formData.avatarUrl,
      });
      setProfile(res.data); setEditing(false);
      setMessage('Perfil actualizado correctamente');
      setTimeout(() => setMessage(''), 3000);
    } catch { setError('Error al actualizar'); }
    finally { setSaving(false); }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="min-h-screen bg-sand-50">
      <PageHeader title="Mi perfil" subtitle="Gestiona tu información personal" />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Card className="overflow-hidden">
          <div className="flex items-center gap-6 border-b border-sand-100 bg-sand-50 p-8">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-3xl font-bold text-white shadow-sm">
              {profile?.firstName?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-sand-900">{profile?.firstName} {profile?.lastName}</h2>
              <p className="text-sm text-sand-500">{profile?.email}</p>
              <Badge variant="brand" className="mt-1.5">Campista</Badge>
            </div>
          </div>

          {message && (
            <div className="mx-8 mt-6 flex items-center gap-2 rounded-[var(--radius-control)] border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              <Check size={16} /> {message}
            </div>
          )}
          {error && (
            <div className="mx-8 mt-6 flex items-center gap-2 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className="space-y-6 p-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Nombre" htmlFor="profile-firstname">
                <Input id="profile-firstname" type="text" name="firstName" value={formData.firstName || ''} onChange={handleChange} disabled={!editing} />
              </Field>
              <Field label="Apellido" htmlFor="profile-lastname">
                <Input id="profile-lastname" type="text" name="lastName" value={formData.lastName || ''} onChange={handleChange} disabled={!editing} />
              </Field>
              <Field label="Teléfono" htmlFor="profile-phone">
                <Input id="profile-phone" type="tel" name="phone" value={formData.phone || ''} onChange={handleChange} disabled={!editing} placeholder={editing ? '+34 600 000 000' : 'No especificado'} />
              </Field>
              <Field label="Fecha de nacimiento" htmlFor="profile-birthdate">
                <Input id="profile-birthdate" type="date" name="birthDate" value={formData.birthDate || ''} onChange={handleChange} disabled={!editing} />
              </Field>
            </div>

            <div className="flex justify-end gap-3 border-t border-sand-100 pt-4">
              {editing ? (
                <>
                  <Button id="profile-cancel" variant="outline" onClick={() => { setFormData(profile); setEditing(false); }}>Cancelar</Button>
                  <Button id="profile-save" onClick={handleSave} disabled={saving}>
                    {saving ? (<><Spinner size={16} /> Guardando…</>) : 'Guardar cambios'}
                  </Button>
                </>
              ) : (
                <Button id="profile-edit" onClick={() => setEditing(true)}>Editar perfil</Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
