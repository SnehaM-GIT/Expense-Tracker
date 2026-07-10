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

const getDefaultCategories = () => {
    const baseId = Date.now();
    return [
      { id: baseId + 1, name: "Grocery", color: "#f97316", icon: "🛒", type: "expense" },
      { id: baseId + 2, name: "Food", color: "#f43f5e", icon: "🍔", type: "expense" },
      { id: baseId + 3, name: "Entertainment", color: "#8b5cf6", icon: "🎬", type: "expense" },
      { id: baseId + 4, name: "Rent", color: "#0ea5e9", icon: "🏠", type: "expense" },
      { id: baseId + 5, name: "Salary", color: "#16a34a", icon: "💼", type: "income" },
      { id: baseId + 6, name: "Other", color: "#64748b", icon: "📁", type: "income" },
    ];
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
    saveStoredCategories(newUser.id, getDefaultCategories());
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
        saveStoredCategories(localUser.id, getDefaultCategories());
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
    <div className="login-shell">
      <div className="login-card">
        <div className="login-hero">
          <div>
            <p className="eyebrow">Personal Finance</p>
            <h1>Expense Tracker</h1>
            <p className="login-subtitle">Track income and expenses with a clean, modern interface.</p>
          </div>
          <div className="login-toggle">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={mode === "login" ? "tab-btn active" : "tab-btn"}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={mode === "register" ? "tab-btn active" : "tab-btn"}
            >
              Create Account
            </button>
          </div>
        </div>

        <form onSubmit={mode === "login" ? handleLogin : handleRegister} className="login-form">
          <h2>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>
          <div className="login-fields">
            {mode === "register" && (
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="login-input"
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
          </div>
          <button type="submit" className="primary-btn">
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        {error && <p className="login-error">{error}</p>}
        {message && <p className="login-message">{message}</p>}

        <button type="button" onClick={handleResetSession} className="secondary-link">
          Reset saved session
        </button>
      </div>
    </div>
  );
}