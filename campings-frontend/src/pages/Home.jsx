import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, Loader2, X } from 'lucide-react';
import { getCampings } from '../services/api';
import { ServiceIcon } from '../lib/serviceIcons';
import { heroImage } from '../lib/placeholderImages';
import CampingCard from '../components/CampingCard';
import Skeleton from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import { controlClass } from '../components/ui/Field';
import { cn } from '../lib/cn';

const PAGE_SIZE = 9;

const ALL_SERVICES = ['Piscina', 'Wifi', 'Mascotas', 'Restaurante', 'Electricidad'];

const TYPES = [
  { value: '', label: 'Cualquier tipo' },
  { value: 'BEACH', label: 'Playa' },
  { value: 'MOUNTAIN', label: 'Montaña' },
  { value: 'INLAND', label: 'Interior' },
  { value: 'RURAL', label: 'Rural' },
  { value: 'LAKE', label: 'Lago' },
  { value: 'RIVER', label: 'Río' },
  { value: 'ISLAND', label: 'Isla' },
];

const PRICES = [
  { value: '', label: 'Cualquier precio' },
  { value: '25', label: 'Hasta 25 €' },
  { value: '50', label: 'Hasta 50 €' },
  { value: '75', label: 'Hasta 75 €' },
  { value: '100', label: 'Hasta 100 €' },
];

const Home = () => {
  const [campings, setCampings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [province, setProvince] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLast, setIsLast] = useState(true);

  const servicesParam = selectedServices.join(',');

  const fetchPage = useCallback(
    (pageToLoad, replace) => {
      const params = { page: pageToLoad, size: PAGE_SIZE };
      if (searchTerm.trim()) params.q = searchTerm.trim();
      if (province.trim()) params.province = province.trim();
      if (type) params.type = type;
      if (maxPrice) params.maxPrice = maxPrice;
      if (servicesParam) params.services = servicesParam;

      return getCampings(params).then((res) => {
        const data = res.data;
        setTotalElements(data.totalElements);
        setTotalPages(data.totalPages);
        setPage(data.page);
        setIsLast(data.last);
        setCampings((prev) => (replace ? data.content : [...prev, ...data.content]));
      });
    },
    [searchTerm, province, type, maxPrice, servicesParam],
  );

  // Cualquier cambio de filtro/búsqueda recarga la primera página (con debounce).
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchPage(0, true)
        .catch(() => {})
        .finally(() => {
          setLoading(false);
          setSearching(false);
        });
    }, 300);
    return () => clearTimeout(timeout);
  }, [fetchPage]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchPage(page + 1, false)
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  };

  const toggleService = (service) =>
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
    );

  const activeFilterCount =
    selectedServices.length + (province ? 1 : 0) + (type ? 1 : 0) + (maxPrice ? 1 : 0);

  const clearFilters = () => {
    setSelectedServices([]);
    setProvince('');
    setType('');
    setMaxPrice('');
  };

  return (
    <div className="min-h-screen bg-sand-50">
      {/* HERO — foto a sangre con scrim de legibilidad (no gradiente diagonal de marca). */}
      <header className="relative isolate flex min-h-[78vh] items-end overflow-hidden">
        <img
          src={heroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-sand-900/35" aria-hidden="true" />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-sand-900/90 via-sand-900/30 to-transparent"
          aria-hidden="true"
        />

        <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-accent-400">
            {loading ? ' ' : `${totalElements} campings · toda España`}
          </p>
          <h1 className="max-w-2xl font-display text-5xl font-bold leading-[0.98] text-white drop-shadow-sm sm:text-6xl lg:text-7xl">
            Tu próxima acampada
            <span className="text-accent-400">.</span>
            <br />
            empieza aquí
          </h1>
          <p className="mt-5 max-w-lg text-lg text-white/85">
            Compara servicios, precios y categorías de los mejores campings del
            país en un solo sitio.
          </p>

          {/* Búsqueda flotante con profundidad real. */}
          <div className="mt-8 max-w-xl">
            <div className="relative">
              <Search
                size={20}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sand-400"
              />
              <input
                id="home-search"
                type="text"
                placeholder="Ej. Tarragona, Costa Brava, Sierra de Cazorla…"
                className="h-14 w-full rounded-[var(--radius-control)] border border-white/20 bg-white py-3.5 pl-12 pr-12 text-base text-sand-900 shadow-2xl shadow-sand-900/30 placeholder:text-sand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/30"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setSearching(true); }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2">
                {searching ? (
                  <Loader2 size={20} className="animate-spin text-brand-500" />
                ) : searchTerm ? (
                  <button
                    type="button"
                    onClick={() => { setSearchTerm(''); setSearching(true); }}
                    aria-label="Limpiar búsqueda"
                    className="text-sand-400 hover:text-sand-700"
                  >
                    <X size={20} />
                  </button>
                ) : null}
              </span>
            </div>

            <div className="mt-3">
              <button
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition-colors',
                  showFilters || activeFilterCount > 0
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-sand-700 hover:bg-sand-100',
                )}
              >
                <SlidersHorizontal size={15} />
                Filtros
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-semibold text-brand-700">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {showFilters && (
                <div className="mt-3 space-y-3 rounded-[var(--radius-card)] bg-white/95 p-4 shadow-lg">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Provincia"
                      className={cn(controlClass, 'py-2 text-sm')}
                    />
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className={cn(controlClass, 'py-2 text-sm')}
                    >
                      {TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    <select
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className={cn(controlClass, 'py-2 text-sm')}
                    >
                      {PRICES.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ALL_SERVICES.map((service) => {
                      const active = selectedServices.includes(service);
                      return (
                        <button
                          key={service}
                          onClick={() => toggleService(service)}
                          aria-pressed={active}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                            active
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-sand-300 text-sand-700 hover:border-sand-400 hover:bg-sand-100',
                          )}
                        >
                          <ServiceIcon service={service} size={14} />
                          {service}
                        </button>
                      );
                    })}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-sm font-medium text-brand-600 hover:text-brand-700"
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* RESULTADOS */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex items-end justify-between gap-4 border-b border-sand-200 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-sand-900 sm:text-3xl">
              {searchTerm.trim() ? `Resultados para “${searchTerm.trim()}”` : 'Explora campings'}
            </h2>
            <p className="mt-1 text-sm text-sand-500">
              {loading
                ? 'Cargando…'
                : `${totalElements} ${totalElements === 1 ? 'camping' : 'campings'}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[var(--radius-card)] border border-sand-200 bg-white"
              >
                <Skeleton className="aspect-[4/3] rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-8 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : campings.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-sand-300 py-20 text-center">
            <Search size={40} strokeWidth={1.5} className="mb-4 text-sand-300" />
            <p className="text-lg font-medium text-sand-700">
              No encontramos campings
            </p>
            <p className="mt-1 text-sm text-sand-500">
              Prueba con otros términos de búsqueda o quita algún filtro.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {campings.map((camping) => (
                <CampingCard key={camping.id} camping={camping} />
              ))}
            </div>

            {!isLast && (
              <div className="mt-10 flex flex-col items-center gap-2">
                <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Cargando…
                    </>
                  ) : (
                    'Cargar más campings'
                  )}
                </Button>
                <p className="text-xs text-sand-400">
                  Página {page + 1} de {totalPages}
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Home;
