import React, { useState } from "react";
import axios from "axios";
import { getStoredCategories, saveStoredCategories, saveStoredExpenses } from "./services/storage";

const USERS_STORAGE_KEY = "expenseTrackerUsers";

const getStoredUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveStoredUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

const createLocalUser = (name, email, password) => {
  const users = getStoredUsers();
  const existingUser = users.find((user) => user.email.toLowerCase() === email.toLowerCase());

  if (existingUser) {
    return existingUser;
  }

  const newUser = {
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    password,
  };

  users.push(newUser);
  saveStoredUsers(users);
  // initialize default categories and empty expenses for this user
  const defaultCategories = [
    { id: Date.now() + 1, name: "Food", color: "#f97316", icon: "🍔" },
    { id: Date.now() + 2, name: "Transport", color: "#0ea5e9", icon: "🚌" },
    { id: Date.now() + 3, name: "Shopping", color: "#10b981", icon: "🛍️" },
  ];
  saveStoredCategories(newUser.id, defaultCategories);
  saveStoredExpenses(newUser.id, []);

  return newUser;
};

const resolveUserId = (payload) => {
  return payload?.userId || payload?.id || payload?.user?.id || payload?.user?.userId || payload?.data?.userId || payload?.data?.id;
};

export default function LoginPage({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const completeLogin = (userId) => {
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userId", userId);
    onLoginSuccess(userId);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const storedUsers = getStoredUsers();
    const localUser = storedUsers.find(
      (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
    );

    if (localUser) {
      // ensure user has base storage initialized
      const existingCategories = getStoredCategories(localUser.id) || [];
      if (!existingCategories || existingCategories.length === 0) {
        const defaultCategories = [
          { id: Date.now() + 1, name: "Food", color: "#f97316", icon: "🍔" },
          { id: Date.now() + 2, name: "Transport", color: "#0ea5e9", icon: "🚌" },
          { id: Date.now() + 3, name: "Shopping", color: "#10b981", icon: "🛍️" },
        ];
        saveStoredCategories(localUser.id, defaultCategories);
        saveStoredExpenses(localUser.id, []);
      }
      completeLogin(localUser.id);
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

      const userId = resolveUserId(res.data);
      if (userId) {
        completeLogin(userId);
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

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/api/auth/register", {
        name,
        email,
        password,
      });

      const newUserId = resolveUserId(res.data);
      if (newUserId) {
        completeLogin(newUserId);
        setMessage("Account created successfully");
        return;
      }
    } catch (err) {
      console.error("Register error:", err);
    }

    const fallbackUser = createLocalUser(name, email, password);
    completeLogin(fallbackUser.id);
    setMessage("Account created locally and signed in.");
  };

  const handleResetSession = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userId");
    setError("");
    setMessage("Saved session cleared. You can sign in again.");
    setMode("login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg text-center w-full max-w-md">
        <div className="flex justify-center mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`px-4 py-2 rounded-l-lg ${mode === "login" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700"}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`px-4 py-2 rounded-r-lg ${mode === "register" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700"}`}
          >
            Create Account
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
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
              className="border p-2 rounded w-full mb-4"
              required
            />

            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600"
            >
              Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <h1 className="text-3xl font-bold mb-6">Create Account</h1>

            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-2 rounded w-full mb-4"
              required
            />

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
              className="border p-2 rounded w-full mb-4"
              required
            />

            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600"
            >
              Create Account
            </button>
          </form>
        )}

        {error && <p className="text-red-500 mt-4">{error}</p>}
        {message && <p className="text-green-600 mt-4">{message}</p>}

        <button
          type="button"
          onClick={handleResetSession}
          className="text-sm text-gray-500 mt-4 underline"
        >
          Reset saved session
        </button>
      </div>
    </div>
  );
}