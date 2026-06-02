import { useState } from "react";

export default function AuthPanel({ token, role, onLogin, onLogout }) {
  const [mode, setMode] = useState("login"); // 'login' or 'register'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [verifyResult, setVerifyResult] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint =
      mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body =
      mode === "login" ? { email, password } : { name, email, password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        if (mode === "login") {
          onLogin(data.token, data.role);
        } else {
          alert("Registration successful! Please login.");
          setMode("login");
          setPassword("");
        }
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Network error", err);
    }
  };

  const handleVerify = async () => {
    if (!token) return alert("Login first");
    setVerifyResult("...");
    try {
      const res = await fetch("/api/auth/verify", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setVerifyResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setVerifyResult("Error", err);
    }
  };

  if (token) {
    return (
      <div className="auth-panel">
        <span className="auth-info">
          Logged in as <strong>{role}</strong>
        </span>
        <button onClick={onLogout}>Logout</button>
        <button onClick={handleVerify} style={{ background: "#6b7280" }}>
          Verify Token
        </button>
        {verifyResult && <pre className="verify-result">{verifyResult}</pre>}
      </div>
    );
  }

  return (
    <div className="auth-panel">
      <div className="auth-tabs">
        <button
          className={`tab-btn ${mode === "login" ? "active" : ""}`}
          onClick={() => setMode("login")}
        >
          Login
        </button>
        <button
          className={`tab-btn ${mode === "register" ? "active" : ""}`}
          onClick={() => setMode("register")}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        {mode === "register" && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>
      </form>
      {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
