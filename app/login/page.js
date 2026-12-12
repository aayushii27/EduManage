"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <GraduationCap size={34} />
        </div>

        <h1>Welcome Back!</h1>
        <p className="auth-subtitle">
          Login to your EduManage account
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link href="/register">Register here</Link>
        </p>
      </div>

      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 25px;
          background: #faf7f2;
          color: #3e2b22;
        }

        .auth-card {
          width: 100%;
          max-width: 430px;
          padding: 38px;
          background: white;
          border: 1px solid #eadfd5;
          border-radius: 18px;
          box-shadow: 0 8px 30px rgba(70, 45, 30, 0.08);
        }

        .auth-logo {
          width: 65px;
          height: 65px;
          margin: 0 auto 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #70452f;
          color: white;
          border-radius: 16px;
        }

        h1 {
          text-align: center;
          font-size: 27px;
          margin: 0 0 8px;
        }

        .auth-subtitle {
          text-align: center;
          color: #8b776b;
          margin: 0 0 28px;
          font-size: 14px;
        }

        label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin: 17px 0 8px;
        }

        .auth-input {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 12px;
          border: 1px solid #ddcfc3;
          border-radius: 9px;
          color: #8b776b;
        }

        .auth-input:focus-within {
          border-color: #70452f;
        }

        .auth-input input {
          width: 100%;
          min-width: 0;
          padding: 13px 0;
          border: none;
          outline: none;
          color: #3e2b22;
          background: transparent;
          font-size: 14px;
        }

        .password-toggle {
          border: none;
          background: transparent;
          color: #8b776b;
          cursor: pointer;
          display: flex;
          padding: 4px;
        }

        .auth-button {
          width: 100%;
          padding: 13px;
          margin-top: 25px;
          border: none;
          border-radius: 9px;
          background: #70452f;
          color: white;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .auth-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .auth-error {
          padding: 11px;
          border-radius: 8px;
          background: #fff0ed;
          border: 1px solid #f2c8c0;
          color: #a33a2b;
          font-size: 13px;
        }

        .auth-footer {
          text-align: center;
          margin: 24px 0 0;
          color: #8b776b;
          font-size: 14px;
        }

        .auth-footer a {
          color: #70452f;
          font-weight: 700;
          text-decoration: none;
        }

        @media (max-width: 480px) {
          .auth-card {
            padding: 25px 20px;
          }
        }
      `}</style>
    </main>
  );
}