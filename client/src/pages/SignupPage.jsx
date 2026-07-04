import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import "../styles/Auth.css";

const API_BASE_URL = process.env.REACT_APP_SERVER_URL || "";

export default function SignupPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const name = form.get("name");
    const email = form.get("email");
    const password = form.get("password");
    const role = form.get("role") || "student";

    try {
      const r = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const d = await r.json();
      if (!r.ok || !d?.success) {
        throw new Error(d?.message || "Signup failed");
      }
      localStorage.setItem("token", d.token);
      localStorage.setItem("user", JSON.stringify(d.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Signup failed");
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
        setError(data.message || "Google signup failed");
      }
    } catch (error) {
      console.error("Google signup error:", error);
      setError("Google signup error. Please try again.");
    }
  };

  const handleGoogleError = () => setError("Google signup was cancelled.");

  return (
    <div className="auth-page">
      <div className="heading-container">
        <h2>Create your account</h2>
        <div className="motto">Join projects. Meet teammates. Grow.</div>
      </div>

      <div className="auth-container">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input type="text" name="name" placeholder="Your name" required />

          <label>Email</label>
          <input type="email" name="email" placeholder="you@example.com" required />

          <label>Password</label>
          <input type="password" name="password" placeholder="••••••••" required />

          <label>Role</label>
          <select name="role" defaultValue="student">
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
          </select>

          <button type="submit" className="auth-btn">Sign up</button>
        </form>

        <div className="divider"><span>or</span></div>

        <div className="google-login">
          <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
        </div>

        <div className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
