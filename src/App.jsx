import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Layout from "./components/layout/Layout";
import Loader from "./components/ui/Loader";
import Home from "./features/home/pages/Home";
import Doctors from "./features/doctors/pages/Doctors";
import DoctorDetails from "./features/doctors/pages/DoctorDetails";
import Bookings from "./features/bookings/pages/Bookings";
import { Login } from "./features/auth/pages/Login";
import { Register } from "./features/auth/pages/Register";
import { ForgotPassword } from "./features/auth/pages/ForgotPassword";

function AppRoutes() {
  const location = useLocation();
  const [loadedPath, setLoadedPath] = useState(null);

  // Show the loader for 1 second on every route change.
  const loading = loadedPath !== location.pathname;

  useEffect(() => {
    const timer = setTimeout(() => setLoadedPath(location.pathname), 1000);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (loading) {
    return <Loader />;
  }

  return (
    <Routes>
      {/* Routes with shared Navbar + Footer */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:doctorId" element={<DoctorDetails />} />
        <Route path="/bookings" element={<Bookings />} />
      </Route>

      {/* Auth routes without Navbar/Footer */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
