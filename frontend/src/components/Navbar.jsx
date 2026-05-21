import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-[var(--bg-secondary)] border-b border-white/10 px-8 h-[60px] sticky top-0 z-[100]">
      <div className="max-w-[1400px] mx-auto h-full flex items-center justify-between">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 no-underline font-bold text-[1.15rem] text-[var(--text-primary)]"
        >
          <span className="text-[1.3rem]">✨</span>

          <span>
            NeuroCode Reviewer{" "}
            <span className="bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] bg-clip-text text-transparent">
              AI
            </span>
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Link
                to="/"
                className="text-[var(--text-secondary)] no-underline text-[0.9rem] font-medium transition-colors duration-200 hover:text-[var(--text-primary)]"
              >
                Editor
              </Link>

              <Link
                to="/history"
                className="text-[var(--text-secondary)] no-underline text-[0.9rem] font-medium transition-colors duration-200 hover:text-[var(--text-primary)]"
              >
                History
              </Link>

              <Link to="/analytics" className="text-[var(--text-secondary)] no-underline text-[0.9rem] font-medium transition-colors duration-200 hover:text-[var(--text-primary)]">
                Analytics
              </Link>

              <div className="w-px h-5 bg-white/10" />

              <span className="hidden sm:inline text-[0.85rem] text-[var(--text-secondary)]">
                👤 {user?.name}
              </span>

              <button
                className="px-4 py-2 rounded-lg text-[0.875rem] font-semibold cursor-pointer border border-white/10 bg-transparent text-[var(--text-secondary)] transition-all duration-200 hover:text-[var(--text-primary)] hover:border-white/25"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-[0.875rem] font-semibold no-underline inline-flex items-center bg-transparent text-[var(--text-secondary)] transition-colors duration-200 hover:text-[var(--text-primary)]"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-[0.875rem] font-semibold no-underline inline-flex items-center text-white bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[0_4px_12px_rgba(108,92,231,0.4)]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
