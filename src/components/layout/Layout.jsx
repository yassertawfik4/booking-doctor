import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = () => {
  return (
    <div className="min-h-screen bg-page pb-16 md:pb-0">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
};

export default Layout;
