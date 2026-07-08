import { useState, useEffect } from 'react';
import {
  Users, Backpack, Briefcase, Shield, Ban, Tent, CircleCheck,
  PauseCircle, BedDouble, PartyPopper, ClipboardList,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import Card from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { getAdminStats } from '../services/api';
import { cn } from '../lib/cn';

const StatCard = ({ label, value, icon, accent = 'text-sand-900' }) => {
  const Icon = icon;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-sand-500">{label}</p>
        <Icon size={18} className="text-sand-400" />
      </div>
      <p className={cn('mt-2 text-3xl font-bold', accent)}>{value}</p>
    </Card>
  );
};

const sectionTitle = 'mb-3 text-sm font-semibold uppercase tracking-wider text-sand-500';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAdminStats()
      .then(res => setStats(res.data))
      .catch(() => setError('No se pudieron cargar las métricas'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Resumen" subtitle="Vista global de la plataforma">
      {error && (
        <div className="mb-6 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size={36} className="text-purple-600" /></div>
      ) : stats && (
        <div className="space-y-8">
          <section>
            <h2 className={sectionTitle}>Usuarios</h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <StatCard label="Total" value={stats.totalUsers} icon={Users} />
              <StatCard label="Campistas" value={stats.campers} icon={Backpack} />
              <StatCard label="Gestores" value={stats.managers} icon={Briefcase} />
              <StatCard label="Admins" value={stats.admins} icon={Shield} />
              <StatCard label="Bloqueados" value={stats.blockedUsers} icon={Ban}
                accent={stats.blockedUsers > 0 ? 'text-accent-600' : 'text-sand-900'} />
            </div>
          </section>

          <section>
            <h2 className={sectionTitle}>Campings</h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              <StatCard label="Total" value={stats.totalCampings} icon={Tent} />
              <StatCard label="Activos" value={stats.activeCampings} icon={CircleCheck} accent="text-brand-600" />
              <StatCard label="Inactivos" value={stats.inactiveCampings} icon={PauseCircle}
                accent={stats.inactiveCampings > 0 ? 'text-amber-600' : 'text-sand-900'} />
            </div>
          </section>

          <section>
            <h2 className={sectionTitle}>Actividad</h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              <StatCard label="Estancias" value={stats.totalStays} icon={BedDouble} />
              <StatCard label="Actividades" value={stats.totalActivities} icon={PartyPopper} />
              <StatCard label="Reservas de servicios" value={stats.totalServiceReservations} icon={ClipboardList} />
            </div>
          </section>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
