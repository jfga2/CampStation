import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/**
 * Protege una ruta. Si se pasa `role`, además exige que el usuario tenga
 * ese rol; en caso contrario lo redirige a su área correspondiente.
 */
const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    // Rol incorrecto: enviamos al usuario a su propia área de inicio.
    const home = user?.role === 'ROLE_ADMIN'
      ? '/admin'
      : user?.role === 'ROLE_CAMPING'
        ? '/manager'
        : '/';
    return <Navigate to={home} replace />;
  }

  return children;
};

export default ProtectedRoute;
