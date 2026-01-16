import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";

// Navigation links configuration
const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/students", label: "Students" },
  { to: "/teachers", label: "Teachers" },
  { to: "/courses", label: "Courses" },
  { to: "/enrollments", label: "Enrollments" },
  { to: "/teacher-courses", label: "Assignments" },
];

export default function Navbar() {
  const location = useLocation(); // Get current route
  const navigate = useNavigate(); // Navigation function
  const { logout } = useAuth(); // Auth context
  const [open, setOpen] = useState(false); 
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark"); 

  // Listen for theme changes from Dashboard or other tabs
  useEffect(() => {
    const updateTheme = () => setDarkMode(localStorage.getItem("theme") === "dark");
    window.addEventListener("theme-change", updateTheme); 
    window.addEventListener("storage", updateTheme); 
    return () => {
      window.removeEventListener("theme-change", updateTheme);
      window.removeEventListener("storage", updateTheme);
    };
  }, []);

  // Handle logout and redirect
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={`sticky top-0 z-50 border-b transition-colors ${
      darkMode ? "bg-gray-900 border-gray-800 text-white" : "bg-white border-gray-200 text-gray-900"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/dashboard" className={`text-xl font-black ${darkMode ? "text-blue-400" : "text-blue-600"}`}>
          Space Academy
        </Link>

        {/* Desktop & Tablet Navigation - Show on medium screens and up */}
        <div className="hidden md:flex items-center gap-3 lg:gap-6">
          <div className="flex gap-3 lg:gap-6">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`font-medium transition ${
                  location.pathname === link.to // Highlight active link
                    ? "text-blue-500"
                    : darkMode
                    ? "text-gray-300 hover:text-white"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setOpen(!open)}
          className={`md:hidden text-2xl ${darkMode ? "text-white" : "text-gray-800"}`}
        >
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className={`md:hidden px-6 py-4 border-t space-y-3 ${
          darkMode ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"
        }`}>
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)} 
              className={`block font-medium ${
                location.pathname === link.to
                  ? "text-blue-500"
                  : darkMode
                  ? "text-gray-300 hover:text-white"
                  : "text-gray-700 hover:text-blue-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={() => { handleLogout(); setOpen(false); }}
            className="w-full text-left px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}