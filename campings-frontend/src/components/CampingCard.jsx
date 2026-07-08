import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowRight } from 'lucide-react';
import { ServiceIcon } from '../lib/serviceIcons';
import { campingImage } from '../lib/placeholderImages';

/**
 * Tarjeta de camping. Un único gesto de hover deliberado: la tarjeta se eleva
 * ~2px con cambio de sombra real (sin scale en la imagen ni nudge del enlace).
 */
const CampingCard = ({ camping }) => (
  <Link
    to={`/campings/${camping.id}`}
    className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-sand-200 bg-white shadow-[var(--shadow-card)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
  >
    <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
      <img
        src={camping.imageUrl || campingImage(camping.id)}
        alt={camping.name}
        loading="lazy"
        className="h-full w-full object-cover"
      />
      {/* Scrim inferior para que la categoría/etiqueta se lea sobre la foto. */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-sand-900/55 to-transparent"
        aria-hidden="true"
      />
      {camping.campingType && (
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-sand-700 shadow-sm">
          {camping.campingType}
        </span>
      )}
      {camping.category > 0 && (
        <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-sand-800 shadow-sm">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          {camping.category}
        </span>
      )}
    </div>

    <div className="flex flex-1 flex-col p-5">
      <h3 className="mb-1 font-display text-lg font-semibold leading-snug text-sand-900">
        {camping.name}
      </h3>

      <p className="mb-3 flex items-center gap-1 text-sm text-sand-500">
        <MapPin size={14} />
        {camping.city || 'España'}
        {camping.province ? `, ${camping.province}` : ''}
      </p>

      {camping.shortDescription && (
        <p className="mb-4 line-clamp-2 text-sm text-sand-600">
          {camping.shortDescription}
        </p>
      )}

      {camping.services?.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {camping.services.slice(0, 3).map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700"
            >
              <ServiceIcon service={s} size={12} />
              {s}
            </span>
          ))}
          {camping.services.length > 3 && (
            <span className="rounded-full bg-sand-100 px-2 py-0.5 text-xs text-sand-500">
              +{camping.services.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-sand-100 pt-3">
        {camping.minPrice ? (
          <span className="font-display text-lg font-semibold text-sand-900">
            {Number(camping.minPrice).toFixed(0)}€
            <span className="ml-1 text-xs font-normal text-sand-500">/ noche</span>
          </span>
        ) : (
          <span className="text-sm text-sand-400">Consultar precios</span>
        )}
        <span className="flex items-center gap-1 text-sm font-medium text-brand-600">
          Ver detalles
          <ArrowRight
            size={15}
            className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </div>
  </Link>
);

export default CampingCard;
