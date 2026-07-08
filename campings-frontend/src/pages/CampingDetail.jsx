import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star, MapPin, Clock, Phone, Mail, Globe, Tent, CalendarCheck,
  CircleCheck, AlertCircle,
} from 'lucide-react';
import { getCampingDetail, createServiceReservation, createStay } from '../services/api';
import { useAuth } from '../context/useAuth';
import { campingImage } from '../lib/placeholderImages';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Field, { Input, controlClass } from '../components/ui/Field';
import { cn } from '../lib/cn';

const today = () => new Date().toISOString().split('T')[0];

const emptyStayForm = () => ({
  accommodationTypeId: '',
  checkInDate: '',
  checkOutDate: '',
  adultsCount: 1,
  childrenCount: 0,
  notes: '',
});

const CampingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isManager } = useAuth();
  const [camping, setCamping] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);

  const [reserveModal, setReserveModal] = useState(null);
  const [reserveForm, setReserveForm] = useState({ requestedDatetime: '', adultsCount: 1, childrenCount: 0, message: '' });
  const [reserving, setReserving] = useState(false);
  const [reserveMsg, setReserveMsg] = useState('');

  const [stayModalOpen, setStayModalOpen] = useState(false);
  const [stayForm, setStayForm] = useState(emptyStayForm());
  const [booking, setBooking] = useState(false);
  const [stayMsg, setStayMsg] = useState('');
  const [stayDone, setStayDone] = useState(false);

  useEffect(() => {
    getCampingDetail(id).then(res => { setCamping(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleReserve = async () => {
    if (!reserveForm.requestedDatetime) { setReserveMsg('Selecciona fecha y hora'); return; }
    setReserving(true); setReserveMsg('');
    try {
      await createServiceReservation({
        campingServiceId: reserveModal.campingServiceId,
        requestedDatetime: reserveForm.requestedDatetime + ':00',
        adultsCount: reserveForm.adultsCount,
        childrenCount: reserveForm.childrenCount,
        message: reserveForm.message || null,
      });
      setReserveMsg('¡Reserva solicitada correctamente!');
      setTimeout(() => { setReserveModal(null); setReserveMsg(''); }, 1500);
    } catch (err) {
      setReserveMsg(err.response?.data?.message || 'Error al reservar');
    } finally { setReserving(false); }
  };

  const openStayModal = (accommodationTypeId = '') => {
    setStayForm({ ...emptyStayForm(), accommodationTypeId: accommodationTypeId ? String(accommodationTypeId) : '' });
    setStayMsg(''); setStayDone(false); setStayModalOpen(true);
  };

  const handleBookStay = async () => {
    if (!stayForm.accommodationTypeId) { setStayMsg('Selecciona un tipo de alojamiento'); return; }
    if (!stayForm.checkInDate || !stayForm.checkOutDate) { setStayMsg('Indica las fechas de entrada y salida'); return; }
    if (stayForm.checkOutDate <= stayForm.checkInDate) { setStayMsg('La fecha de salida debe ser posterior a la de entrada'); return; }
    setBooking(true); setStayMsg('');
    try {
      await createStay({
        campingId: Number(id),
        accommodationTypeId: Number(stayForm.accommodationTypeId),
        checkInDate: stayForm.checkInDate,
        checkOutDate: stayForm.checkOutDate,
        adultsCount: stayForm.adultsCount,
        childrenCount: stayForm.childrenCount,
        notes: stayForm.notes || null,
      });
      setStayDone(true);
      setStayMsg('¡Estancia reservada! Te llevamos a Mis Estancias…');
      setTimeout(() => navigate('/my-stays'), 1800);
    } catch (err) {
      setStayMsg(err.response?.data?.message || 'Error al reservar la estancia');
    } finally { setBooking(false); }
  };

  if (loading) return <PageSpinner />;

  if (!camping) return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand-50">
      <p className="text-lg text-sand-500">Camping no encontrado</p>
      <Link to="/" className="mt-4 font-medium text-brand-600 hover:underline">Volver al inicio</Link>
    </div>
  );

  const images = camping.media?.filter(m => m.mediaType === 'PHOTO') || [];
  const heroSrc = images.length > 0 ? images[selectedImg]?.url : campingImage(camping.id, 1920);
  const accommodationTypes = camping.accommodationTypes || [];
  const canBookInApp = camping.bookingMode === 'DIRECT' && accommodationTypes.length > 0;
  const selectedAccommodation = accommodationTypes.find(at => String(at.id) === stayForm.accommodationTypeId);

  const reserveError = reserveMsg.includes('Error') || reserveMsg.includes('Selecciona');

  return (
    <div className="min-h-screen bg-sand-50">
      {/* Hero */}
      <div className="relative h-[380px] bg-sand-900 md:h-[480px]">
        <img src={heroSrc} alt={camping.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-sand-900/85 via-sand-900/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {camping.category > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-sand-800">
                  <Star size={12} className="fill-amber-400 text-amber-400" /> {camping.category}
                </span>
              )}
              {camping.campingType && (
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-medium text-white">{camping.campingType}</span>
              )}
            </div>
            <h1 className="font-display text-4xl font-bold text-white drop-shadow-sm md:text-5xl">{camping.name}</h1>
            {camping.city && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-lg text-white/85">
                <MapPin size={18} /> {camping.city}{camping.province ? `, ${camping.province}` : ''}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {images.map((img, i) => (
              <button key={img.id} onClick={() => setSelectedImg(i)}
                className={cn(
                  'h-14 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition',
                  i === selectedImg ? 'border-brand-500 shadow-lg' : 'border-white/60 opacity-70 hover:opacity-100',
                )}>
                <img src={img.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            <Card className="p-8">
              <h2 className="mb-4 font-display text-2xl font-bold text-sand-900">Sobre este camping</h2>
              <p className="leading-relaxed text-sand-600">{camping.longDescription || camping.shortDescription}</p>
              {camping.openingInfoText && (
                <div className="mt-4 flex items-center gap-2 rounded-[var(--radius-control)] border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
                  <Clock size={16} /> {camping.openingInfoText}
                </div>
              )}
            </Card>

            {camping.services?.length > 0 && (
              <Card className="p-8">
                <h2 className="mb-4 font-display text-2xl font-bold text-sand-900">Servicios</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {camping.services.map(s => (
                    <div key={s.campingServiceId} className="flex items-center justify-between rounded-[var(--radius-control)] border border-brand-100 bg-brand-50 p-4">
                      <div className="flex items-center gap-3">
                        {s.icon && <span className="text-xl leading-none">{s.icon}</span>}
                        <span className="font-medium text-brand-800">{s.name}</span>
                      </div>
                      {s.reservable && isAuthenticated && (
                        <Button size="sm" onClick={() => { setReserveModal(s); setReserveForm({ requestedDatetime: '', adultsCount: 1, childrenCount: 0, message: '' }); setReserveMsg(''); }}>
                          Reservar
                        </Button>
                      )}
                      {s.reservable && !isAuthenticated && (
                        <Button as={Link} to="/login" variant="outline" size="sm">Inicia sesión</Button>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {camping.activities?.length > 0 && (
              <Card className="p-8">
                <h2 className="mb-4 font-display text-2xl font-bold text-sand-900">Actividades</h2>
                <div className="space-y-4">
                  {camping.activities.map(act => (
                    <div key={act.id} className="rounded-[var(--radius-control)] border border-sand-200 p-4 transition-colors hover:border-brand-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-sand-900">{act.title}</h3>
                          {act.location && <p className="mt-1 inline-flex items-center gap-1 text-sm text-sand-500"><MapPin size={13} /> {act.location}</p>}
                          {act.description && <p className="mt-2 text-sm text-sand-600">{act.description}</p>}
                        </div>
                        <div className="ml-4 flex-shrink-0 text-right">
                          {act.isPaid && act.price && <p className="font-bold text-sand-800">{act.price}€</p>}
                          {act.capacity && <p className="text-xs text-sand-400">{act.registeredCount}/{act.capacity} plazas</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-display text-lg font-bold text-sand-900">Reservar tu estancia</h3>
              <p className="mb-4 text-sm text-sand-400">Elige fechas y alojamiento</p>

              {camping.bookingMode === 'DIRECT' && (
                accommodationTypes.length === 0 ? (
                  <p className="text-sm text-sand-500">Este camping aún no ha publicado sus alojamientos.</p>
                ) : isManager ? (
                  <p className="text-sm text-sand-500">Las reservas de estancia están disponibles para campistas.</p>
                ) : isAuthenticated ? (
                  <Button size="lg" className="w-full" onClick={() => openStayModal()}>
                    <Tent size={18} /> Reservar estancia
                  </Button>
                ) : (
                  <Button as={Link} to="/login" variant="outline" size="lg" className="w-full">
                    Inicia sesión para reservar
                  </Button>
                )
              )}

              {camping.bookingMode === 'EXTERNAL_URL' && camping.externalBookingUrl && (
                <Button as="a" href={camping.externalBookingUrl} target="_blank" rel="noopener noreferrer" size="lg" className="w-full">
                  <Globe size={18} /> Reservar en la web del camping
                </Button>
              )}

              {camping.bookingMode === 'EMAIL' && camping.bookingEmail && (
                <Button as="a" href={`mailto:${camping.bookingEmail}`} size="lg" className="w-full">
                  <Mail size={18} /> Solicitar reserva por correo
                </Button>
              )}

              {(!camping.bookingMode || camping.bookingMode === 'NONE') && (
                <p className="text-sm text-sand-500">
                  Este camping no admite reservas online. Contacta directamente con el camping.
                </p>
              )}
            </Card>

            {accommodationTypes.length > 0 && (
              <Card className="p-6">
                <h3 className="mb-4 font-display text-lg font-bold text-sand-900">Alojamientos</h3>
                <div className="space-y-3">
                  {accommodationTypes.map(at => (
                    <div key={at.id} className="flex items-center justify-between rounded-[var(--radius-control)] bg-sand-50 p-3">
                      <div>
                        <p className="font-medium text-sand-800">{at.label}</p>
                        {at.quantity && <p className="text-xs text-sand-400">{at.quantity} unidades</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        {at.minPrice && <p className="whitespace-nowrap font-bold text-sand-800">desde {at.minPrice}€</p>}
                        {canBookInApp && isAuthenticated && !isManager && (
                          <Button size="sm" onClick={() => openStayModal(at.id)}>Reservar</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-6">
              <h3 className="mb-4 font-display text-lg font-bold text-sand-900">Contacto</h3>
              <div className="space-y-3 text-sm text-sand-600">
                {camping.phone && <p className="inline-flex items-center gap-2"><Phone size={15} className="text-sand-400" /> {camping.phone}</p>}
                {camping.email && <p className="inline-flex items-center gap-2"><Mail size={15} className="text-sand-400" /> {camping.email}</p>}
                {camping.website && (
                  <a href={camping.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-brand-600 hover:underline">
                    <Globe size={15} /> Visitar web
                  </a>
                )}
                {camping.address && <p className="inline-flex items-center gap-2"><MapPin size={15} className="text-sand-400" /> {camping.address}</p>}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Service Reservation Modal */}
      <Modal
        open={!!reserveModal}
        onClose={() => setReserveModal(null)}
        title="Reservar servicio"
        subtitle={reserveModal ? `${reserveModal.icon || ''} ${reserveModal.name}`.trim() : ''}
        footer={
          <>
            <Button variant="outline" className="flex-1" onClick={() => setReserveModal(null)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleReserve} disabled={reserving}>
              {reserving ? 'Reservando…' : 'Confirmar reserva'}
            </Button>
          </>
        }
      >
        {reserveMsg && (
          <div className={cn(
            'mb-4 flex items-center gap-2 rounded-[var(--radius-control)] border p-3 text-sm',
            reserveError ? 'border-accent-500/30 bg-accent-500/10 text-accent-600' : 'border-green-200 bg-green-50 text-green-700',
          )}>
            {reserveError ? <AlertCircle size={16} /> : <CircleCheck size={16} />} {reserveMsg}
          </div>
        )}
        <div className="space-y-4">
          <Field label="Fecha y hora" htmlFor="reserve-datetime">
            <Input id="reserve-datetime" type="datetime-local" value={reserveForm.requestedDatetime}
              onChange={e => setReserveForm({ ...reserveForm, requestedDatetime: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Adultos" htmlFor="reserve-adults">
              <Input id="reserve-adults" type="number" min="1" max="10" value={reserveForm.adultsCount}
                onChange={e => setReserveForm({ ...reserveForm, adultsCount: parseInt(e.target.value) || 1 })} />
            </Field>
            <Field label="Niños" htmlFor="reserve-children">
              <Input id="reserve-children" type="number" min="0" max="10" value={reserveForm.childrenCount}
                onChange={e => setReserveForm({ ...reserveForm, childrenCount: parseInt(e.target.value) || 0 })} />
            </Field>
          </div>
          <Field label="Mensaje (opcional)" htmlFor="reserve-message">
            <textarea id="reserve-message" rows={2} value={reserveForm.message}
              onChange={e => setReserveForm({ ...reserveForm, message: e.target.value })}
              placeholder="Ej: Mesa para 2, cerca de la ventana"
              className={cn(controlClass, 'resize-none')} />
          </Field>
        </div>
      </Modal>

      {/* Stay Booking Modal */}
      <Modal
        open={stayModalOpen}
        onClose={() => !booking && setStayModalOpen(false)}
        title="Reservar estancia"
        subtitle={camping.name}
        footer={
          <>
            <Button variant="outline" className="flex-1" onClick={() => setStayModalOpen(false)} disabled={booking}>Cancelar</Button>
            <Button className="flex-1" onClick={handleBookStay} disabled={booking || stayDone}>
              {booking ? 'Reservando…' : 'Confirmar estancia'}
            </Button>
          </>
        }
      >
        {stayMsg && (
          <div className={cn(
            'mb-4 flex items-center gap-2 rounded-[var(--radius-control)] border p-3 text-sm',
            stayDone ? 'border-green-200 bg-green-50 text-green-700' : 'border-accent-500/30 bg-accent-500/10 text-accent-600',
          )}>
            {stayDone ? <CircleCheck size={16} /> : <AlertCircle size={16} />} {stayMsg}
          </div>
        )}
        <div className="space-y-4">
          <Field label="Tipo de alojamiento" htmlFor="stay-accommodation">
            <select id="stay-accommodation" value={stayForm.accommodationTypeId}
              onChange={e => setStayForm({ ...stayForm, accommodationTypeId: e.target.value })}
              className={controlClass}>
              <option value="">Selecciona un alojamiento</option>
              {accommodationTypes.map(at => (
                <option key={at.id} value={at.id}>
                  {at.label}{at.minPrice ? ` — desde ${at.minPrice}€` : ''}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Entrada" htmlFor="stay-checkin">
              <Input id="stay-checkin" type="date" min={today()} value={stayForm.checkInDate}
                onChange={e => setStayForm({ ...stayForm, checkInDate: e.target.value })} />
            </Field>
            <Field label="Salida" htmlFor="stay-checkout">
              <Input id="stay-checkout" type="date" min={stayForm.checkInDate || today()} value={stayForm.checkOutDate}
                onChange={e => setStayForm({ ...stayForm, checkOutDate: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Adultos" htmlFor="stay-adults">
              <Input id="stay-adults" type="number" min="1" max="20" value={stayForm.adultsCount}
                onChange={e => setStayForm({ ...stayForm, adultsCount: parseInt(e.target.value) || 1 })} />
            </Field>
            <Field label="Niños" htmlFor="stay-children">
              <Input id="stay-children" type="number" min="0" max="20" value={stayForm.childrenCount}
                onChange={e => setStayForm({ ...stayForm, childrenCount: parseInt(e.target.value) || 0 })} />
            </Field>
          </div>
          <Field label="Notas (opcional)" htmlFor="stay-notes">
            <textarea id="stay-notes" rows={2} value={stayForm.notes}
              onChange={e => setStayForm({ ...stayForm, notes: e.target.value })}
              placeholder="Ej: Llegada sobre las 18h, parcela con sombra"
              className={cn(controlClass, 'resize-none')} />
          </Field>
          {selectedAccommodation?.minPrice && (
            <p className="inline-flex items-center gap-1 text-xs text-sand-400">
              <CalendarCheck size={13} /> Precio orientativo: desde {selectedAccommodation.minPrice}€ / noche. El importe final lo confirma el camping.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CampingDetail;
