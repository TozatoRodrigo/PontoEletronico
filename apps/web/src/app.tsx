import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from './lib/firebase';
import { onAuthStateChanged, isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { Toaster } from '@/components/ui/toaster';
import Navigation from '@/components/layout/navigation';
import Login from './routes/login';
import Ponto from './routes/ponto';
import Historico from './routes/historico';
import AdminDashboard from './routes/admin/dashboard';
import AdminUsuarios from './routes/admin/usuarios';
import AdminPoliticas from './routes/admin/politicas';
import AdminPendencias from './routes/admin/pendencias';
import AdminRelatorios from './routes/admin/relatorios';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for mock user first
    const mockUser = window.localStorage.getItem('mockUser');
    if (mockUser) {
      setUser(JSON.parse(mockUser));
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      
      // Handle email link sign-in
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
          email = window.prompt('Por favor, informe seu email para confirmar');
        }
        
        if (email) {
          signInWithEmailLink(auth, email, window.location.href)
            .then((result) => {
              window.localStorage.removeItem('emailForSignIn');
              setUser(result.user);
            })
            .catch((error) => {
              console.error('Error signing in with email link', error);
            });
        }
      }
    });
    
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 mx-auto mb-4 border-4 border-blue-200 border-t-blue-600 rounded-full"
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-600 font-medium"
          >
            Carregando...
          </motion.p>
        </div>
      </motion.div>
    );
  }

  const handleLogout = () => {
    // Clear mock user
    window.localStorage.removeItem('mockUser');
    // Also sign out from Firebase
    auth.signOut();
    // Reload to reset state
    window.location.reload();
  };

  // Mock user data for development
  const mockUser = user ? {
    name: user.displayName || "João Silva",
    email: user.email || "joao.silva@empresa.com",
    avatar: user.photoURL || undefined,
    role: 'admin' as const // Change to 'user' for regular user experience
  } : null;

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen">
        {user && (
          <Navigation 
            user={mockUser!}
            onLogout={handleLogout}
          />
        )}
        
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={user ? <Ponto /> : <Login />} />
            <Route path="/ponto" element={user ? <Ponto /> : <Login />} />
            <Route path="/historico" element={user ? <Historico /> : <Login />} />
            <Route path="/admin/dashboard" element={user ? <AdminDashboard /> : <Login />} />
            <Route path="/admin/usuarios" element={user ? <AdminUsuarios /> : <Login />} />
            <Route path="/admin/politicas" element={user ? <AdminPoliticas /> : <Login />} />
            <Route path="/admin/pendencias" element={user ? <AdminPendencias /> : <Login />} />
            <Route path="/admin/relatorios" element={user ? <AdminRelatorios /> : <Login />} />
          </Routes>
        </AnimatePresence>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;