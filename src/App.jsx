import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import Layout from "./components/layout/Layout";
import Loader from "./components/ui/Loader";
import Home from "./features/home/pages/Home";
import Doctors from "./features/doctors/pages/Doctors";
import DoctorDetails from "./features/doctors/pages/DoctorDetails";
import Laboratories from "./features/laboratories/pages/Laboratories";
import LaboratoryDetails from "./features/laboratories/pages/LaboratoryDetails";
import Bookings from "./features/bookings/pages/Bookings";
import BookingDetails from "./features/bookings/pages/BookingDetails";
import LaboratoryBookingDetails from "./features/bookings/pages/LaboratoryBookingDetails";
import Profile from "./features/profile/pages/Profile";
import { Login } from "./features/auth/pages/Login";
import { Register } from "./features/auth/pages/Register";
import { ForgotPassword } from "./features/auth/pages/ForgotPassword";
import { VerifyEmail } from "./features/auth/pages/VerifyEmail";
import AccountSuspended from "./features/auth/pages/AccountSuspended";
import { AuthProvider } from "./features/auth/context/AuthProvider";
import { useAuth } from "./features/auth/hooks/useAuth";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import { queryClient } from "./lib/queryClient";

import DashboardHome from "./features/dashboard/pages/DashboardHome";
import AdminDoctors from "./features/dashboard/pages/AdminDoctors";
import AdminDoctorDetails from "./features/dashboard/pages/AdminDoctorDetails";
import AdminCategories from "./features/dashboard/pages/AdminCategories";
import AdminSlots from "./features/dashboard/pages/AdminSlots";
import AdminAppointments from "./features/dashboard/pages/AdminAppointments";
import AdminUsers from "./features/dashboard/pages/AdminUsers";
import AdminReviews from "./features/dashboard/pages/AdminReviews";
import AdminMedicalRecord from "./features/dashboard/pages/AdminMedicalRecord";
import AdminLaboratories from "./features/dashboard/pages/AdminLaboratories";
import AdminLaboratoryDetails from "./features/dashboard/pages/AdminLaboratoryDetails";
import AdminLaboratoryMedicalRecord from "./features/dashboard/pages/AdminLaboratoryMedicalRecord";

function AppRoutes() {
  const location = useLocation();
  const [loadedPath, setLoadedPath] = useState(null);
  const { isLoading } = useAuth();

  const loading = loadedPath !== location.pathname;

  useEffect(() => {
    const timer = setTimeout(() => setLoadedPath(location.pathname), 1000);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (isLoading) {
    return <Loader />;
  }

  if (loading) {
    return <Loader />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:doctorId" element={<DoctorDetails />} />
        <Route path="/laboratories" element={<Laboratories />} />
        <Route
          path="/laboratories/:laboratoryId"
          element={<LaboratoryDetails />}
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <Bookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings/laboratories/:laboratoryBookingId"
          element={
            <ProtectedRoute>
              <LaboratoryBookingDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings/:appointmentId"
          element={
            <ProtectedRoute>
              <BookingDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/admin" element={<ProtectedRoute requireAdmin><DashboardHome /></ProtectedRoute>} />
      <Route path="/admin/doctors" element={<ProtectedRoute requireAdmin><AdminDoctors /></ProtectedRoute>} />
      <Route path="/admin/laboratories" element={<ProtectedRoute requireAdmin><AdminLaboratories /></ProtectedRoute>} />
      <Route path="/admin/laboratories/:laboratoryId" element={<ProtectedRoute requireAdmin><AdminLaboratoryDetails /></ProtectedRoute>} />
      <Route
        path="/admin/doctors/:doctorId"
        element={<ProtectedRoute requireAdmin><AdminDoctorDetails /></ProtectedRoute>}
      />
      <Route path="/admin/categories" element={<ProtectedRoute requireAdmin><AdminCategories /></ProtectedRoute>} />
      <Route path="/admin/slots" element={<ProtectedRoute requireAdmin><AdminSlots /></ProtectedRoute>} />
      <Route path="/admin/appointments" element={<ProtectedRoute requireAdmin><AdminAppointments /></ProtectedRoute>} />
      <Route
        path="/admin/appointments/:appointmentId/record"
        element={<ProtectedRoute requireAdmin><AdminMedicalRecord /></ProtectedRoute>}
      />
      <Route
        path="/admin/laboratory-bookings/:laboratoryBookingId/record"
        element={<ProtectedRoute requireAdmin><AdminLaboratoryMedicalRecord /></ProtectedRoute>}
      />
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/reviews" element={<ProtectedRoute requireAdmin><AdminReviews /></ProtectedRoute>} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/account-suspended" element={<AccountSuspended />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster
        position="top-right"
        gutter={12}
        toastOptions={{
          duration: 4500,
          className:
            "!max-w-sm !rounded-xl !border !border-line/30 !bg-card !px-4 !py-3 !text-sm !font-semibold !text-ink !shadow-xl",
          error: { duration: 6000 },
          success: {
            iconTheme: {
              primary: "var(--color-brand)",
              secondary: "var(--color-card)",
            },
          },
        }}
      />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
