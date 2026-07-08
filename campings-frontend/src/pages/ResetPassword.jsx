import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { resetPassword } from '../services/api';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo restablecer la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-sand-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="inline-flex rounded-[var(--radius-control)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <Logo iconClassName="h-12 w-auto" textClassName="h-7 w-auto" />
          </Link>
        </div>

        <div className="rounded-[var(--radius-card)] border border-sand-200 bg-white p-8 shadow-[var(--shadow-card)]">
          {done ? (
            <div className="text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={28} />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">Contraseña actualizada</h1>
              <p className="mt-2 text-sm text-sand-500">Te llevamos al inicio de sesión…</p>
            </div>
          ) : !token ? (
            <div className="text-center">
              <h1 className="font-display text-2xl font-bold text-sand-900">Enlace no válido</h1>
              <p className="mt-2 text-sm text-sand-500">
                Falta el token de restablecimiento. Solicita un nuevo enlace.
              </p>
              <Link
                to="/forgot-password"
                className="mt-6 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Solicitar enlace
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-sand-900">Nueva contraseña</h1>
              <p className="mt-1 text-sm text-sand-500">Elige una contraseña nueva para tu cuenta.</p>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-sand-700">
                    Nueva contraseña
                  </label>
                  <div className="relative">
                    <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
                    <input
                      id="reset-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      required
                      className="h-11 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white pl-10 pr-3.5 text-sand-900 placeholder:text-sand-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-confirm" className="mb-1.5 block text-sm font-medium text-sand-700">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <Lock size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
                    <input
                      id="reset-confirm"
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Repite la contraseña"
                      required
                      className="h-11 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white pl-10 pr-3.5 text-sand-900 placeholder:text-sand-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Guardando…
                    </>
                  ) : (
                    'Cambiar contraseña'
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
