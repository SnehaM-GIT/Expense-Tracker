import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

export default function Register({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault(); // ✅ Prevents page reload

    if (!form.name || !form.email || !form.password) {
      setError("Please fill all fields");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      const data = await response.json(); // ✅ Expect backend to return new user info
      const newUserId = data.id || 1; // fallback mock

      // ✅ Save and redirect
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userId", newUserId);
      onLoginSuccess(newUserId); // trigger login state in App.js

      alert("Registration successful!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Registration failed. Try again later.");
    }
  };

  return (
    <div className="app-container">
      <h1>Register</h1>
      <form className="input-group" onSubmit={handleRegister}>
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />
        <button type="submit">Sign Up</button>
      </form>

      {error && <p className="error">{error}</p>}

      <p style={{ marginTop: "15px" }}>
        Already have an account?{" "}
        <span
          style={{ color: "#42a8bf", cursor: "pointer" }}
          onClick={() => navigate("/login")}
        >
          Login
        </span>
      </p>
    </div>
);
}