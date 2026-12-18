import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Appointment from './pages/Appointment';
// import Astrologer from './pages/Astrologer';
// import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import Shop from './pages/Shop';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

const Guard = ({ role, children }) => {
  const { user, loading } = useAuth();
  const token = localStorage.getItem('token');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-gold border-t-maroon animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-maroon">
            Verifying Access...
          </p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/user/dashboard'} replace />;
  }

  return children;
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isDashboard =
    pathname.startsWith('/user/dashboard') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {!isDashboard && <Navbar />}
      <AuthModal />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/appointment" element={<Appointment />} />
        {/* <Route path="/astrologer" element={<Astrologer />} />
        <Route path="/pricing" element={<Pricing />} /> */}
        <Route path="/contact" element={<Contact />} />
        <Route path="/shop" element={<Shop />} />

        {/* Redirect legacy /dashboard to /user/dashboard */}
        <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />

        {/* Protected User Dashboard Routes */}
        <Route path="/user/dashboard" element={<Guard role="user"><Dashboard /></Guard>} />
        <Route path="/user/dashboard/profile" element={<Guard role="user"><Dashboard /></Guard>} />

        {/* Protected Admin Dashboard Routes */}
        <Route path="/admin" element={<Guard role="admin"><Admin /></Guard>} />
        <Route path="/admin/services" element={<Guard role="admin"><Admin /></Guard>} />
        <Route path="/admin/users" element={<Guard role="admin"><Admin /></Guard>} />
        <Route path="/admin/appointments" element={<Guard role="admin"><Admin /></Guard>} />
      </Routes>
      {!isDashboard && <Footer />}
    </>
  );
}
