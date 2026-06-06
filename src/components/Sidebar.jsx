import {
  FaMapMarkedAlt,
  FaTachometerAlt,
  FaTruck,
  FaSignOutAlt,
  FaClipboardList,
  FaCalendarAlt,
} from "react-icons/fa";

import { Link } from "react-router-dom";

export default function Sidebar() {
  const logout = () => {
    localStorage.removeItem("token");

    window.location.href = "/";
  };

  return (
    <div className="w-64 h-screen bg-blue-900 text-white">
      <h1 className="text-2xl font-bold p-5">Air Bersih</h1>

      <nav className="flex flex-col gap-3 p-5">
        <Link to="/dashboard" className="flex items-center gap-2">
          <FaTachometerAlt />
          Dashboard
        </Link>

        <Link to="/peta" className="flex items-center gap-2">
          <FaMapMarkedAlt />
          Peta Kekeringan
        </Link>

        <Link to="/wilayah" className="flex items-center gap-2">
          <FaMapMarkedAlt />
          Wilayah
        </Link>

        <Link to="/armada" className="flex items-center gap-2">
          <FaTruck />
          Armada Tangki
        </Link>

        <Link to="/laporan" className="flex items-center gap-2">
          <FaClipboardList />
          Laporan Krisis
        </Link>

        <Link to="/jadwal" className="flex items-center gap-2">
          <FaCalendarAlt />
          Jadwal Distribusi
        </Link>

        <button onClick={logout} className="flex items-center gap-2 text-left">
          <FaSignOutAlt />
          Logout
        </button>
      </nav>
    </div>
  );
}
