import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import "../styles/Auth.css";

const API_BASE_URL = process.env.REACT_APP_SERVER_URL || "";

export default function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const token = useMemo(() => localStorage.getItem("token") || "", []);
  if (token) {
    // Already logged in
    navigate("/dashboard");
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const email = form.get("email");
    const password = form.get("password");

    try {
      const r = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const d = await r.json();
      if (!r.ok || !d?.success) {
        throw new Error(d?.message || "Login failed");
      }
      localStorage.setItem("token", d.token);
      localStorage.setItem("user", JSON.stringify(d.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });
      const data = await response.json();
      if (response.ok && data.token && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        setError(data.message || "Google login failed");
      }
    } catch (error) {
      console.error("Google login error:", error);
      setError("Google login error. Please try again.");
    }
  };

  const handleGoogleError = () => setError("Google login was cancelled.");

  return (
    <div className="auth-page">
      <div className="heading-container">
        <h2>Welcome back</h2>
        <div className="motto">Collaborate • Build • Shine</div>
      </div>

      <div className="auth-container">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input type="email" name="email" placeholder="you@example.com" required />

          <label>Password</label>
          <input type="password" name="password" placeholder="••••••••" required />

          <button type="submit" className="auth-btn">Sign in</button>
        </form>

        <div className="divider"><span>or</span></div>

        <div className="google-login">
          <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
        </div>

        <div className="auth-link">
          New here? <Link to="/signup">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
