import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, Mail } from 'lucide-react';
import { verifyEmail, resendVerification } from '../services/api';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  // El caso "sin token" se resuelve en el estado inicial para no llamar a
  // setState de forma síncrona dentro del efecto.
  const [status, setStatus] = useState(token ? 'loading' : 'error'); // loading | success | error
  const [message, setMessage] = useState(token ? '' : 'Falta el token de verificación en el enlace.');
  const [resendEmail, setResendEmail] = useState('');
  const [resent, setResent] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !token) return; // evita doble ejecución en StrictMode
    started.current = true;

    verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.data?.message || 'Cuenta verificada. Ya puedes iniciar sesión.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'No se pudo verificar la cuenta.');
      });
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    try {
      await resendVerification(resendEmail);
      setResent(true);
    } catch {
      setResent(true); // respuesta genérica: no revelamos si el email existe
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

        <div className="rounded-[var(--radius-card)] border border-sand-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
          {status === 'loading' && (
            <>
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                <Loader2 size={28} className="animate-spin" />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">Verificando tu cuenta…</h1>
            </>
          )}

          {status === 'success' && (
            <>
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={28} />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">¡Cuenta verificada!</h1>
              <p className="mt-2 text-sm text-sand-500">{message}</p>
              <Button as={Link} to="/login" size="lg" className="mt-6 w-full">
                Iniciar sesión
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-500/10 text-accent-600">
                <AlertCircle size={28} />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">No se pudo verificar</h1>
              <p className="mt-2 text-sm text-sand-500">{message}</p>

              {resent ? (
                <p className="mt-6 rounded-[var(--radius-control)] border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  Si la cuenta existe y no está verificada, te hemos enviado un nuevo correo.
                </p>
              ) : (
                <form onSubmit={handleResend} className="mt-6 space-y-3 text-left">
                  <label htmlFor="resend-email" className="block text-sm font-medium text-sand-700">
                    ¿Enlace caducado? Reenvía la verificación
                  </label>
                  <div className="relative">
                    <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sand-400" />
                    <input
                      id="resend-email"
                      type="email"
                      value={resendEmail}
                      onChange={(e) => setResendEmail(e.target.value)}
                      placeholder="tu@email.com"
                      required
                      className="h-11 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white pl-10 pr-3.5 text-sand-900 placeholder:text-sand-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                    />
                  </div>
                  <Button type="submit" variant="outline" className="w-full">
                    Reenviar correo de verificación
                  </Button>
                </form>
              )}

              <Link to="/login" className="mt-6 inline-block text-sm font-medium text-brand-600 hover:text-brand-700">
                Volver a iniciar sesión
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
