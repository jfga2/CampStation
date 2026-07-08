import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { useAuth } from '../context/useAuth';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { controlClass } from '../components/ui/Field';
import Pagination from '../components/ui/Pagination';
import { cn } from '../lib/cn';
import {
  getAdminUsers, blockUser, unblockUser, changeUserRole,
} from '../services/api';

const PAGE_SIZE = 15;

const ROLES = [
  { value: 'CAMPER', label: 'Campista' },
  { value: 'CAMPING', label: 'Gestor' },
  { value: 'ADMIN', label: 'Admin' },
];

const roleBadge = {
  ROLE_CAMPER: 'brand',
  ROLE_CAMPING: 'warning',
  ROLE_ADMIN: 'neutral',
};

const roleLabel = {
  ROLE_CAMPER: 'Campista',
  ROLE_CAMPING: 'Gestor',
  ROLE_ADMIN: 'Admin',
};

const AdminUsers = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, size: PAGE_SIZE, sort: 'id' };
    if (search.trim()) params.search = search.trim();
    if (roleFilter) params.role = roleFilter;
    getAdminUsers(params)
      .then(res => {
        setUsers(res.data.content);
        setTotalPages(res.data.totalPages);
        setTotalElements(res.data.totalElements);
      })
      .catch(() => setError('No se pudieron cargar los usuarios'))
      .finally(() => setLoading(false));
  }, [search, roleFilter, page]);

  // Al cambiar un filtro, vuelve a la primera página.
  useEffect(() => { setPage(0); }, [search, roleFilter]);

  // Recarga al cambiar el filtro de rol/página; la búsqueda se aplica con debounce.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleToggleBlock = async (u) => {
    setBusyId(u.id);
    setError('');
    try {
      const res = u.blocked ? await unblockUser(u.id) : await blockUser(u.id);
      setUsers(prev => prev.map(x => (x.id === u.id ? res.data : x)));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar el usuario');
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (u, role) => {
    if (role === u.role.replace('ROLE_', '')) return;
    setBusyId(u.id);
    setError('');
    try {
      const res = await changeUserRole(u.id, role);
      setUsers(prev => prev.map(x => (x.id === u.id ? res.data : x)));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cambiar el rol');
    } finally {
      setBusyId(null);
    }
  };

  const smallControl = cn(controlClass, 'py-2 text-sm');

  return (
    <AdminLayout title="Usuarios" subtitle="Gestiona cuentas, roles y bloqueos">
      {error && (
        <div className="mb-4 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>
      )}

      {/* Filtros */}
      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por email…"
            className={cn(smallControl, 'pl-9')}
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={cn(smallControl, 'sm:w-48')}>
          <option value="">Todos los roles</option>
          {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </Card>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={36} className="text-purple-600" /></div>
      ) : users.length === 0 ? (
        <Card className="p-12 text-center text-sand-500">No hay usuarios que coincidan con la búsqueda.</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sand-50 text-left text-sand-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Rol</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {users.map(u => {
                  const isSelf = u.id === user?.id;
                  return (
                    <tr key={u.id} className={busyId === u.id ? 'opacity-50' : ''}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-sand-900">{u.email}</p>
                        <p className="text-xs text-sand-400">
                          {u.displayName || (u.role === 'ROLE_CAMPING' ? `${u.managedCampingsCount} camping(s)` : '—')}
                          {isSelf && <span className="ml-2 font-medium text-purple-600">(tú)</span>}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={roleBadge[u.role] || 'neutral'}>{roleLabel[u.role] || u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {u.blocked
                          ? <Badge variant="danger">Bloqueado</Badge>
                          : <Badge variant="success">Activo</Badge>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={u.role.replace('ROLE_', '')}
                            disabled={isSelf || busyId === u.id}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className={cn(controlClass, 'w-auto px-2 py-1.5 text-xs')}
                          >
                            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                          </select>
                          <Button
                            variant={u.blocked ? 'primary' : 'dangerOutline'}
                            size="sm"
                            onClick={() => handleToggleBlock(u)}
                            disabled={isSelf || busyId === u.id}
                          >
                            {u.blocked ? 'Desbloquear' : 'Bloquear'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {!loading && users.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          onChange={setPage}
          label="usuarios"
        />
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
