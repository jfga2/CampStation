import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import { forgotPassword } from '../services/api';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo procesar la solicitud. Inténtalo de nuevo.');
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
          {sent ? (
            <div className="text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={28} />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">Revisa tu correo</h1>
              <p className="mt-2 text-sm text-sand-500">
                Si <span className="font-medium text-sand-700">{email}</span> está registrado, te
                hemos enviado un enlace para restablecer tu contraseña.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                <ArrowLeft size={15} /> Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-sand-900">¿Olvidaste tu contraseña?</h1>
              <p className="mt-1 text-sm text-sand-500">
                Introduce tu email y te enviaremos un enlace para restablecerla.
              </p>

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
                  <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-sand-700">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400"
                    />
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      required
                      className="h-11 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white pl-10 pr-3.5 text-sand-900 placeholder:text-sand-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Enviando…
                    </>
                  ) : (
                    'Enviar enlace'
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-sand-500">
                <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
                  Volver a iniciar sesión
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
