import React, { useState } from "react";
import { getProfile, requireSupabase } from "./lib/supabase";

const inputStyle = { width: "100%", padding: "0.8rem 1rem", borderRadius: "8px", border: "1px solid #D1D5DB", fontSize: "1rem", boxSizing: "border-box" };
const buttonStyle = { background: "#4F46E5", color: "white", padding: "1rem", borderRadius: "8px", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" };

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const client = requireSupabase();
      if (isLogin) {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onLogin(await getProfile(data.user));
      } else {
        if (!name.trim()) throw new Error("Please enter your full name.");
        const { data, error } = await client.auth.signUp({ email, password, options: { data: { full_name: name.trim() } } });
        if (error) throw error;
        if (data.session) onLogin(await getProfile(data.user));
        else alert("Account created. Please verify your email before signing in.");
      }
    } catch (error) {
      alert(error.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
    <div style={{ flex: 1, background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)", color: "white", display: "flex", flexDirection: "column", justifyContent: "center", padding: "4rem" }}>
      <h1 style={{ fontSize: "3.5rem", marginBottom: "1rem", fontWeight: 800 }}>StudentOneStop</h1>
      <p style={{ fontSize: "1.2rem", opacity: 0.9, maxWidth: "400px", lineHeight: 1.6 }}>Your all-in-one career platform. Join hackathons, find jobs, and prepare for placements.</p>
    </div>
    <div style={{ flex: 1, background: "#FFFFFF", color: "#111827", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <h2 style={{ fontSize: "2rem", textAlign: "center" }}>{isLogin ? "Welcome Back 👋" : "Create an Account 🚀"}</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          {!isLogin && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" style={inputStyle} />}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" style={inputStyle} />
          <input required minLength="6" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 characters)" style={inputStyle} />
          <button disabled={loading} type="submit" style={buttonStyle}>{loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}</button>
        </form>
        <p style={{ textAlign: "center", marginTop: "2rem", color: "#6B7280" }}>{isLogin ? "Don't have an account? " : "Already have an account? "}<button type="button" onClick={() => setIsLogin(!isLogin)} style={{ background: "none", border: "none", color: "#4F46E5", fontWeight: "bold", cursor: "pointer" }}>{isLogin ? "Register" : "Login"}</button></p>
      </div>
    </div>
  </div>;
}

export default Auth;
