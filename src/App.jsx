import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { HelmetProvider } from "react-helmet-async";
import Layout from "./components/layout/Layout";
import Loader from "./components/ui/Loader";
import RouteMetadata from "./components/seo/RouteMetadata";
import { AuthProvider } from "./features/auth/context/AuthProvider";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import { queryClient } from "./lib/queryClient";

const loadHome = () => import("./features/home/pages/Home");
const loadDoctors = () => import("./features/doctors/pages/Doctors");
const loadDoctorDetails = () =>
  import("./features/doctors/pages/DoctorDetails");
const loadLaboratories = () =>
  import("./features/laboratories/pages/Laboratories");
const loadLaboratoryDetails = () =>
  import("./features/laboratories/pages/LaboratoryDetails");

const Home = lazy(loadHome);
const Doctors = lazy(loadDoctors);
const DoctorDetails = lazy(loadDoctorDetails);
const Laboratories = lazy(loadLaboratories);
const LaboratoryDetails = lazy(loadLaboratoryDetails);

if (typeof window !== "undefined") {
  const initialPath = window.location.pathname;
  if (initialPath === "/") void loadHome();
  else if (initialPath === "/doctors") void loadDoctors();
  else if (initialPath.startsWith("/doctors/")) void loadDoctorDetails();
  else if (initialPath === "/laboratories") void loadLaboratories();
  else if (initialPath.startsWith("/laboratories/")) {
    void loadLaboratoryDetails();
  }
}
const Bookings = lazy(() => import("./features/bookings/pages/Bookings"));
const BookingDetails = lazy(
  () => import("./features/bookings/pages/BookingDetails"),
);
const LaboratoryBookingDetails = lazy(
  () => import("./features/bookings/pages/LaboratoryBookingDetails"),
);
const Profile = lazy(() => import("./features/profile/pages/Profile"));
const Login = lazy(() =>
  import("./features/auth/pages/Login").then((module) => ({
    default: module.Login,
  })),
);
const Register = lazy(() =>
  import("./features/auth/pages/Register").then((module) => ({
    default: module.Register,
  })),
);
const ForgotPassword = lazy(() =>
  import("./features/auth/pages/ForgotPassword").then((module) => ({
    default: module.ForgotPassword,
  })),
);
const VerifyEmail = lazy(() =>
  import("./features/auth/pages/VerifyEmail").then((module) => ({
    default: module.VerifyEmail,
  })),
);
const AccountSuspended = lazy(
  () => import("./features/auth/pages/AccountSuspended"),
);

const DashboardHome = lazy(
  () => import("./features/dashboard/pages/DashboardHome"),
);
const AdminDoctors = lazy(
  () => import("./features/dashboard/pages/AdminDoctors"),
);
const AdminDoctorDetails = lazy(
  () => import("./features/dashboard/pages/AdminDoctorDetails"),
);
const AdminCategories = lazy(
  () => import("./features/dashboard/pages/AdminCategories"),
);
const AdminAllowedNames = lazy(
  () => import("./features/dashboard/pages/AdminAllowedNames"),
);
const AdminSlots = lazy(
  () => import("./features/dashboard/pages/AdminSlots"),
);
const AdminAppointments = lazy(
  () => import("./features/dashboard/pages/AdminAppointments"),
);
const AdminUsers = lazy(
  () => import("./features/dashboard/pages/AdminUsers"),
);
const AdminReviews = lazy(
  () => import("./features/dashboard/pages/AdminReviews"),
);
const AdminMedicalRecord = lazy(
  () => import("./features/dashboard/pages/AdminMedicalRecord"),
);
const AdminLaboratories = lazy(
  () => import("./features/dashboard/pages/AdminLaboratories"),
);
const AdminLaboratoryDetails = lazy(
  () => import("./features/dashboard/pages/AdminLaboratoryDetails"),
);
const AdminLaboratoryMedicalRecord = lazy(
  () => import("./features/dashboard/pages/AdminLaboratoryMedicalRecord"),
);

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <RouteMetadata pathname={location.pathname} />
      <Suspense fallback={<Loader />}>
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

          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/doctors"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDoctors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/laboratories"
            element={
              <ProtectedRoute requireAdmin>
                <AdminLaboratories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/laboratories/:laboratoryId"
            element={
              <ProtectedRoute requireAdmin>
                <AdminLaboratoryDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/doctors/:doctorId"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDoctorDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute requireAdmin>
                <AdminCategories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/allowed-names"
            element={
              <ProtectedRoute requireAdmin>
                <AdminAllowedNames />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/slots"
            element={
              <ProtectedRoute requireAdmin>
                <AdminSlots />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/appointments"
            element={
              <ProtectedRoute requireAdmin>
                <AdminAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/appointments/:appointmentId/record"
            element={
              <ProtectedRoute requireAdmin>
                <AdminMedicalRecord />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/laboratory-bookings/:laboratoryBookingId/record"
            element={
              <ProtectedRoute requireAdmin>
                <AdminLaboratoryMedicalRecord />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireAdmin>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reviews"
            element={
              <ProtectedRoute requireAdmin>
                <AdminReviews />
              </ProtectedRoute>
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/account-suspended" element={<AccountSuspended />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <HelmetProvider>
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
    </HelmetProvider>
  );
}

export default App;
