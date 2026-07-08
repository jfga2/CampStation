import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getUnreadNotificationCount } from '../services/api';
import Logo from './Logo';
import Button from './ui/Button';
import { cn } from '../lib/cn';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const { user, isAuthenticated, isManager, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    // El contador de notificaciones es solo para campistas.
    if (isAuthenticated && !isManager && !isAdmin) {
      getUnreadNotificationCount().then(res => setUnread(res.data.count)).catch(() => {});
    }
  }, [isAuthenticated, isManager, isAdmin]);

  // Cerrar el menú de usuario al hacer clic fuera o pulsar Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

  const homeLink = isAdmin ? '/admin' : isManager ? '/manager' : '/';
  const navLink = 'font-medium text-sand-600 transition-colors hover:text-brand-700';

  return (
    <nav className="sticky top-0 z-50 border-b border-sand-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex flex-shrink-0 items-center">
            <Link to={homeLink} className="flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
              <Logo iconClassName="h-10 w-auto" textClassName="h-6 w-auto" />
              {isManager && (
                <span className="hidden rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700 md:inline-block">
                  Gestión
                </span>
              )}
              {isAdmin && (
                <span className="hidden rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700 md:inline-block">
                  Admin
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden items-center space-x-6 md:flex">
            {isAdmin ? (
              <Link to="/admin" className={navLink}>Panel de administración</Link>
            ) : isManager ? (
              <Link to="/manager" className={navLink}>Panel de gestión</Link>
            ) : (
              <Link to="/" className={navLink}>Inicio</Link>
            )}

            {isAuthenticated && !isManager && !isAdmin && (
              <>
                <Link to="/my-stays" className={navLink}>Mis Estancias</Link>
                <Link to="/my-activities" className={navLink}>Actividades</Link>
                <Link to="/my-reservations" className={navLink}>Reservas</Link>
                <Link to="/notifications" className={cn('relative', navLink)}>
                  Notificaciones
                  {unread > 0 && (
                    <span className="absolute -right-4 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </Link>
              </>
            )}

            {isAuthenticated ? (
              /* User dropdown (controlado, accesible por teclado) */
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 rounded-lg font-medium text-sand-600 transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {user?.email?.[0]?.toUpperCase() || '?'}
                  </span>
                  <ChevronDown size={16} className={cn('transition-transform', menuOpen && 'rotate-180')} />
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-52 rounded-[var(--radius-card)] border border-sand-200 bg-white py-2 shadow-lg">
                    <div className="truncate px-4 py-2 text-xs text-sand-400">{user?.email}</div>
                    <hr className="my-1 border-sand-100" />
                    {!isManager && !isAdmin && (
                      <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-sand-600 hover:bg-brand-50 hover:text-brand-700">Mi Perfil</Link>
                    )}
                    {isManager && (
                      <Link to="/manager" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-sand-600 hover:bg-brand-50 hover:text-brand-700">Mis campings</Link>
                    )}
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-sand-600 hover:bg-brand-50 hover:text-brand-700">Panel de administración</Link>
                    )}
                    <button onClick={handleLogout} className="w-full px-4 py-2 text-left text-sm text-accent-600 hover:bg-accent-500/10">Cerrar Sesión</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className={navLink}>Iniciar Sesión</Link>
                <Button as={Link} to="/register" size="sm" className="rounded-full">Registrarse</Button>
              </>
            )}
          </div>

          {/* Mobile button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} aria-label="Menú" className="text-sand-600 hover:text-brand-700 focus:outline-none">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="space-y-2 border-t border-sand-100 bg-white px-4 py-4 shadow-lg md:hidden">
          {isAdmin ? (
            <Link to="/admin" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Panel de administración</Link>
          ) : isManager ? (
            <Link to="/manager" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Panel de gestión</Link>
          ) : (
            <Link to="/" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Inicio</Link>
          )}
          {isAuthenticated && !isManager && !isAdmin && (
            <>
              <Link to="/my-stays" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Mis Estancias</Link>
              <Link to="/my-activities" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Actividades</Link>
              <Link to="/my-reservations" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Reservas</Link>
              <Link to="/notifications" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">
                Notificaciones {unread > 0 && <span className="ml-1 rounded-full bg-accent-500 px-2 py-0.5 text-xs text-white">{unread}</span>}
              </Link>
              <Link to="/profile" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Mi Perfil</Link>
            </>
          )}
          <hr className="border-sand-100" />
          {isAuthenticated ? (
            <button onClick={handleLogout} className="block w-full py-2 text-left text-accent-600">Cerrar Sesión</button>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsOpen(false)} className="block py-2 text-sand-600 hover:text-brand-700">Iniciar Sesión</Link>
              <Button as={Link} to="/register" onClick={() => setIsOpen(false)} className="w-full">Registrarse</Button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
