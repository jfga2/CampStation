import { useState, useEffect, useRef } from 'react';
import { ImagePlus, Trash2, Loader2, ImageOff } from 'lucide-react';
import { getCampingMedia, uploadCampingMedia, deleteCampingMedia } from '../../services/api';
import Card from '../ui/Card';
import Button from '../ui/Button';

const MediaTab = ({ campingId }) => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const fileInput = useRef(null);

  useEffect(() => {
    let active = true;
    getCampingMedia(campingId)
      .then((res) => { if (active) setMedia(res.data); })
      .catch(() => { if (active) setError('No se pudieron cargar las imágenes'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [campingId]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadCampingMedia(campingId, file, { mediaType: 'PHOTO' });
      setMedia((prev) => [...prev, res.data]);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo subir la imagen');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setBusyId(id);
    try {
      await deleteCampingMedia(campingId, id);
      setMedia((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar la imagen');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="py-12 text-center text-sand-400">Cargando imágenes…</div>;

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-sand-500">
          {media.length} {media.length === 1 ? 'imagen' : 'imágenes'}. La primera se usa como portada.
        </p>
        <input
          ref={fileInput}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFile}
          className="hidden"
        />
        <Button onClick={() => fileInput.current?.click()} disabled={uploading} size="sm">
          {uploading ? (
            <><Loader2 size={15} className="animate-spin" /> Subiendo…</>
          ) : (
            <><ImagePlus size={15} /> Subir imagen</>
          )}
        </Button>
      </div>

      {media.length === 0 ? (
        <Card className="flex flex-col items-center p-10 text-center text-sand-400">
          <ImageOff size={32} strokeWidth={1.5} className="mb-3" />
          <p>Aún no hay imágenes. Sube la primera para mostrarla en la ficha del camping.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {media.map((m) => (
            <Card key={m.id} className="group relative overflow-hidden p-0">
              <img
                src={m.url}
                alt={m.title || 'Imagen del camping'}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                disabled={busyId === m.id}
                aria-label="Eliminar imagen"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-accent-600 shadow-sm transition-colors hover:bg-white disabled:opacity-50"
              >
                {busyId === m.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaTab;
