
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      navigate("/organise");
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080d19",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "Inter, sans-serif"
    }}>
      <form
        onSubmit={handleLogin}
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "36px",
          background: "#111827",
          border: "1px solid #273449",
          borderRadius: "18px",
          boxSizing: "border-box"
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: "8px" }}>
          TIME<span style={{ color: "#a78bfa" }}>VERSE</span>
        </h1>

        <p style={{
          textAlign: "center",
          color: "#9ca3af",
          marginBottom: "32px"
        }}>
          Sign in to your TIMEVERSE account
        </p>

        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          autoComplete="email"
          style={inputStyle}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
          style={inputStyle}
        />

        {error && (
          <p style={{ color: "#f87171", fontSize: "14px" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            marginTop: "18px",
            background: "#8b5cf6",
            color: "white",
            border: "none",
            borderRadius: "9px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: loading ? "wait" : "pointer"
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "12px",
            background: "transparent",
            color: "#9ca3af",
            border: "none",
            cursor: "pointer"
          }}
        >
          Back to TIMEVERSE
        </button>
      </form>
    </main>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginTop: "9px",
  marginBottom: "22px",
  background: "#080d19",
  border: "1px solid #374151",
  borderRadius: "8px",
  color: "white",
  fontSize: "15px"
};
