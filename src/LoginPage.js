import React, { useState } from "react";
import axios from "axios";

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

    
      if (res.data.userId) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userId", res.data.userId);

        onLoginSuccess(res.data.userId); 
      } else if (res.data.error) {
        setError(res.data.error);
      } else {
        setError("Unexpected response from server");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Server error or invalid credentials");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-green-50">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-2xl shadow-lg text-center w-96"
      >
        <h1 className="text-3xl font-bold mb-6">Login</h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 rounded w-full mb-4"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 rounded w-full mb-6"
          required
        />

        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600"
        >
          Login
        </button>

        {error && <p className="text-red-500 mt-4">{error}</p>}
      </form>
    </div>
  );
}