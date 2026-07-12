import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const tabs = [
  { to: "/login", key: "login", label: "Sign In" },
  { to: "/register", key: "register", label: "Sign Up" },
];

const AuthTabs = ({ active }) => {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isRegister = active === "register";
  const atTarget = isRegister ? "translateX(100%)" : "translateX(0%)";
  const atOrigin = isRegister ? "translateX(0%)" : "translateX(100%)";

  return (
    <div className="relative mx-auto inline-flex w-fit items-center rounded-full bg-[#eef1f0] p-1 ">
      <div
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out"
        style={{ transform: settled ? atTarget : atOrigin }}
      />
      {tabs.map(({ to, key, label }) => {
        const isActive = key === active;
        return (
          <Link
            key={key}
            to={to}
            className={`relative z-10 flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold tracking-wider uppercase transition-colors duration-300 ${
              isActive
                ? "text-[#191c1e]"
                : "text-[#8b9a94] hover:text-[#3b4a44]"
            }`}
          >
            <span
              className={`size-1.5 rounded-full transition-colors duration-300 ${
                isActive ? "bg-[#34dfb7]" : "bg-[#c3cbc8]"
              }`}
            />
            {label}
          </Link>
        );
      })}
    </div>
  );
};

export default AuthTabs;
