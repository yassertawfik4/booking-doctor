import {
  HomeIcon,
  SearchIcon,
  BookingsIcon,
  ProfileIcon,
} from "../icons";

const navItems = [
  { label: "Home", Icon: HomeIcon },
  { label: "Doctors", Icon: SearchIcon, active: true },
  { label: "Bookings", Icon: BookingsIcon },
  { label: "Profile", Icon: ProfileIcon },
];

function Navbar() {
  return (
    <nav className="flex items-center justify-between bg-white px-6 py-3 shadow-sm">
      <span className="text-xl font-bold text-gray-900">LOGO</span>
      <div className="flex items-center gap-8">
        {navItems.map(({ label, Icon, active }) => (
          <button
            key={label}
            type="button"
            className={`flex cursor-pointer flex-col items-center gap-1 text-xs font-medium transition ${
              active ? "text-[#34dfb7]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default Navbar;
