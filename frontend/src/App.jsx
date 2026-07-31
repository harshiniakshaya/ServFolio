import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

import { LandingPage } from './pages/LandingPage';
import { UserLogin } from './pages/user/UserLogin';
import { UserRegister } from './pages/user/UserRegister';
import { UserDashboard } from './pages/user/UserDashboard';
import { UserProfilePage } from './pages/user/UserProfilePage';
import { CommunityPostsPage } from './pages/user/CommunityPostsPage';

import { NGOLogin } from './pages/ngo/NGOLogin';
import { NGOApplicationForm } from './pages/ngo/NGOApplicationForm';
import { NGODashboard } from './pages/ngo/NGODashboard';
import { NGOEventsPage } from './pages/ngo/NGOEventsPage';
import { NGOVolunteersPage } from './pages/ngo/NGOVolunteersPage';

import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) return null;

  if (!isAuthenticated) {
    // If route is strictly for Admin, redirect to Admin Login
    if (allowedRoles.length === 1 && allowedRoles[0] === 'ADMIN') {
      return <Navigate to="/admin/login" replace />;
    }
    // If route is for NGO, redirect to NGO Login
    if (allowedRoles.includes('NGO') && !allowedRoles.includes('USER')) {
      return <Navigate to="/ngo/login" replace />;
    }
    // Otherwise default to User Login
    return <Navigate to="/user/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          <Navbar />
          
          <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              
              {/* User Routes */}
              <Route path="/user/login" element={<UserLogin />} />
              <Route path="/user/register" element={<UserRegister />} />
              <Route
                path="/user"
                element={
                  <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user/profile"
                element={
                  <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                    <UserProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user/posts"
                element={
                  <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
                    <CommunityPostsPage />
                  </ProtectedRoute>
                }
              />

              {/* NGO Routes */}
              <Route path="/ngo/login" element={<NGOLogin />} />
              <Route path="/ngo/apply" element={<NGOApplicationForm />} />
              <Route
                path="/ngo"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NGODashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/events"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NGOEventsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/volunteers"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NGOVolunteersPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch all redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}
