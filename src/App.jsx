import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./features/auth/pages/Login";
import { Register } from "./features/auth/pages/Register";
import { ForgotPassword } from "./features/auth/pages/ForgotPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
