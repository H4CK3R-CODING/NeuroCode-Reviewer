import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/auth.api";
import useAuth from "../hooks/useAuth";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] =
    useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError("All fields are required.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await registerUser(
        name,
        email,
        password
      );

      login(data.user, data.token);

      navigate("/");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Registration failed. Please try again.";

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter")
      handleRegister();
  };

  return (
    <div
      className="
        min-h-[calc(100vh-60px)]
        flex items-center justify-center
        px-4 py-8
        bg-[var(--bg-primary)]
      "
    >
      <div
        className="
          w-full
          max-w-[420px]
          bg-[var(--bg-secondary)]
          border border-white/10
          rounded-2xl
          px-8 py-10
          flex flex-col
          gap-5
          shadow-[0_20px_60px_rgba(0,0,0,0.4)]
        "
      >
        {/* Logo */}
        <div
          className="
            flex items-center justify-center
            gap-2
            text-[1.4rem]
            font-bold
          "
        >
          <span>✨</span>

          <span
            className="
              bg-gradient-to-r
              from-[var(--accent-primary)]
              to-[var(--accent-secondary)]
              bg-clip-text
              text-transparent
            "
          >
            CodeReview AI
          </span>
        </div>

        <h1
          className="
            text-center
            text-2xl
            font-bold
            text-[var(--text-primary)]
            m-0
          "
        >
          Create account
        </h1>

        <p
          className="
            text-center
            text-[0.875rem]
            text-[var(--text-tertiary)]
            -mt-2
            mb-0
          "
        >
          Start reviewing code with AI in
          seconds
        </p>

        {error && (
          <div
            className="
              bg-[rgba(223,71,89,0.1)]
              border border-[rgba(223,71,89,0.25)]
              text-[#f08090]
              rounded-lg
              px-4 py-3
              text-[0.85rem]
            "
          >
            ⚠️ {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <label
              className="
                text-[0.82rem]
                font-semibold
                text-[var(--text-secondary)]
              "
            >
              Full Name
            </label>

            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              onKeyDown={handleKeyDown}
              autoComplete="name"
              className="
                w-full
                box-border
                bg-[var(--bg-tertiary)]
                border border-white/10
                rounded-lg
                px-4 py-3
                text-[0.9rem]
                text-[var(--text-primary)]
                outline-none
                transition-all duration-200
                placeholder:text-[var(--text-tertiary)]
                focus:border-[var(--accent-primary)]
                focus:shadow-[0_0_0_3px_rgba(108,92,231,0.12)]
              "
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="
                text-[0.82rem]
                font-semibold
                text-[var(--text-secondary)]
              "
            >
              Email
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              onKeyDown={handleKeyDown}
              autoComplete="email"
              className="
                w-full
                box-border
                bg-[var(--bg-tertiary)]
                border border-white/10
                rounded-lg
                px-4 py-3
                text-[0.9rem]
                text-[var(--text-primary)]
                outline-none
                transition-all duration-200
                placeholder:text-[var(--text-tertiary)]
                focus:border-[var(--accent-primary)]
                focus:shadow-[0_0_0_3px_rgba(108,92,231,0.12)]
              "
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="
                text-[0.82rem]
                font-semibold
                text-[var(--text-secondary)]
                flex items-center gap-1
              "
            >
              Password

              <span
                className="
                  font-normal
                  text-[0.78rem]
                  text-[var(--text-tertiary)]
                "
              >
                (min. 6 characters)
              </span>
            </label>

            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              onKeyDown={handleKeyDown}
              autoComplete="new-password"
              className="
                w-full
                box-border
                bg-[var(--bg-tertiary)]
                border border-white/10
                rounded-lg
                px-4 py-3
                text-[0.9rem]
                text-[var(--text-primary)]
                outline-none
                transition-all duration-200
                placeholder:text-[var(--text-tertiary)]
                focus:border-[var(--accent-primary)]
                focus:shadow-[0_0_0_3px_rgba(108,92,231,0.12)]
              "
            />
          </div>
        </div>

        <button
          className="
            w-full
            py-3.5
            bg-gradient-to-r
            from-[var(--accent-primary)]
            to-[var(--accent-secondary)]
            text-white
            border-0
            rounded-[10px]
            text-[0.95rem]
            font-semibold
            cursor-pointer
            transition-all duration-200
            flex items-center justify-center gap-2
            hover:-translate-y-[2px]
            hover:shadow-[0_8px_20px_rgba(108,92,231,0.4)]
            disabled:opacity-70
            disabled:cursor-not-allowed
            disabled:transform-none
          "
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <>
              <span
                className="
                  w-4 h-4
                  border-2
                  border-white/30
                  border-t-white
                  rounded-full
                  animate-spin
                  shrink-0
                "
              />

              Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </button>

        <p
          className="
            text-center
            text-[0.85rem]
            text-[var(--text-tertiary)]
            m-0
          "
        >
          Already have an account?{" "}
          
          <Link
            to="/login"
            className="
              text-[var(--accent-primary)]
              font-semibold
              no-underline
              hover:underline
            "
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}