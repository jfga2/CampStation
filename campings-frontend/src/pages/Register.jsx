import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, MailCheck } from 'lucide-react';
import { register } from '../services/api';
import Logo from '../components/Logo';
import Button from '../components/ui/Button';
import Field, { Input } from '../components/ui/Field';
import { Spinner } from '../components/ui/Spinner';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
      });
      setRegistered(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          'Error al registrarse. Inténtalo de nuevo.',
      );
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
          {registered ? (
            <div className="text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                <MailCheck size={28} />
              </span>
              <h1 className="font-display text-2xl font-bold text-sand-900">Confirma tu correo</h1>
              <p className="mt-2 text-sm text-sand-500">
                Hemos enviado un enlace de verificación a{' '}
                <span className="font-medium text-sand-700">{formData.email}</span>. Ábrelo para
                activar tu cuenta antes de iniciar sesión.
              </p>
              <Button as={Link} to="/login" size="lg" className="mt-6 w-full">
                Ir a iniciar sesión
              </Button>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-sand-900">Crear cuenta</h1>
              <p className="mt-1 text-sm text-sand-500">Crea tu cuenta de campista.</p>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2 rounded-[var(--radius-control)] border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-accent-600"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Nombre" htmlFor="register-firstname">
                    <Input id="register-firstname" type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="Juan" required />
                  </Field>
                  <Field label="Apellido" htmlFor="register-lastname">
                    <Input id="register-lastname" type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="García" required />
                  </Field>
                </div>

                <Field label="Email" htmlFor="register-email">
                  <Input id="register-email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="tu@email.com" required />
                </Field>

                <Field label="Contraseña" htmlFor="register-password">
                  <Input id="register-password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Mínimo 6 caracteres" required />
                </Field>

                <Field label="Confirmar contraseña" htmlFor="register-confirm-password">
                  <Input id="register-confirm-password" type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Repite tu contraseña" required />
                </Field>

                <Button id="register-submit" type="submit" size="lg" disabled={loading} className="mt-2 w-full">
                  {loading ? (
                    <>
                      <Spinner size={18} />
                      Registrando…
                    </>
                  ) : (
                    'Crear cuenta'
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-sand-500">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
                  Inicia sesión
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
