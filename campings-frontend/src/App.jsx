import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import CampingDetail from './pages/CampingDetail';
import MyStays from './pages/MyStays';
import MyActivities from './pages/MyActivities';
import Notifications from './pages/Notifications';
import MyReservations from './pages/MyReservations';
import ManagerDashboard from './pages/ManagerDashboard';
import ManagerCampingForm from './pages/ManagerCampingForm';
import ManagerCamping from './pages/ManagerCamping';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminCampings from './pages/AdminCampings';
import AdminServices from './pages/AdminServices';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/campings/:id" element={<CampingDetail />} />

          {/* Protected camper routes */}
          <Route path="/profile" element={<ProtectedRoute role="ROLE_CAMPER"><Profile /></ProtectedRoute>} />
          <Route path="/my-stays" element={<ProtectedRoute role="ROLE_CAMPER"><MyStays /></ProtectedRoute>} />
          <Route path="/my-activities" element={<ProtectedRoute role="ROLE_CAMPER"><MyActivities /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute role="ROLE_CAMPER"><Notifications /></ProtectedRoute>} />
          <Route path="/my-reservations" element={<ProtectedRoute role="ROLE_CAMPER"><MyReservations /></ProtectedRoute>} />

          {/* Protected camping-manager routes */}
          <Route path="/manager" element={<ProtectedRoute role="ROLE_CAMPING"><ManagerDashboard /></ProtectedRoute>} />
          <Route path="/manager/campings/new" element={<ProtectedRoute role="ROLE_CAMPING"><ManagerCampingForm /></ProtectedRoute>} />
          <Route path="/manager/campings/:id/edit" element={<ProtectedRoute role="ROLE_CAMPING"><ManagerCampingForm /></ProtectedRoute>} />
          <Route path="/manager/campings/:id" element={<ProtectedRoute role="ROLE_CAMPING"><ManagerCamping /></ProtectedRoute>} />

          {/* Protected admin routes */}
          <Route path="/admin" element={<ProtectedRoute role="ROLE_ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="ROLE_ADMIN"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/campings" element={<ProtectedRoute role="ROLE_ADMIN"><AdminCampings /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute role="ROLE_ADMIN"><AdminServices /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
