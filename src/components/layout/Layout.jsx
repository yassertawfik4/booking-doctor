import { lazy, Suspense } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const Footer = lazy(() => import("./Footer"));

const Layout = () => {
  return (
    <div className="min-h-screen bg-page pb-16 md:pb-0">
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-on-brand shadow-lg transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-offset-2"
      >
        Skip to main content
      </a>
      <Navbar />
      <Outlet />
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Layout;
