import { NavLink } from 'react-router-dom';
import { cn } from '../lib/cn';

const tabs = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/users', label: 'Usuarios' },
  { to: '/admin/campings', label: 'Campings' },
  { to: '/admin/services', label: 'Servicios' },
];

/**
 * Cabecera y navegación por pestañas compartidas por todas las vistas del
 * panel de administración. El rol admin usa púrpura como color distintivo.
 */
const AdminLayout = ({ title, subtitle, actions, children }) => (
  <div className="min-h-screen bg-sand-50">
    <header className="border-b border-sand-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
              Administración
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-sand-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sand-500">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>

        <nav className="mt-6 flex flex-wrap gap-1">
          {tabs.map(tab => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-purple-600 text-purple-700'
                    : 'border-transparent text-sand-500 hover:text-sand-800',
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>

    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
  </div>
);

export default AdminLayout;
