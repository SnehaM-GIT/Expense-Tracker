import "./App.css";
import React, { useState, useEffect, useCallback } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { getCategories, addCategory } from "./services/categoryService";
import { getExpenses, addEntry, getCategoryTotalsForMonth, getMonthlyTotal } from "./services/expenseService";
import LoginPage from "./LoginPage";
import CategoryComparisonChart from "./components/CategoryComparisonChart";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [expenseInput, setExpenseInput] = useState({
    description: "",
    amount: "",
    date: "",
    categoryId: "",
  });
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [theme, setTheme] = useState("light");
  const [entryMode, setEntryMode] = useState("expense");
  const [oppositeTotal, setOppositeTotal] = useState(0);

  useEffect(() => {
    const storedTheme = localStorage.getItem("expenseTrackerTheme");
    if (storedTheme) {
      setTheme(storedTheme);
    }
    setLoading(false);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("expenseTrackerTheme", nextTheme);
  };

  useEffect(() => {
    document.body.classList.remove("theme-light", "theme-dark");
    document.body.classList.add(`theme-${theme}`);
  }, [theme]);

  const handleLoginSuccess = (loggedInUserId) => {
    setIsLoggedIn(true);
    setUserId(Number(loggedInUserId));
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userId", loggedInUserId);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserId(null);
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userId");
  };

  const fetchCategories = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await getCategories(userId);
      setCategories((data || []).filter((category) => category != null));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories");
    }
  }, [userId]);

  const fetchExpenses = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await getExpenses(userId);
      setExpenses(data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load expenses");
    }
  }, [userId]);

  const fetchTotalsForMonth = useCallback(async () => {
    if (!userId) return;
    try {
      const catTotals = await getCategoryTotalsForMonth(userId, selectedMonth, selectedYear, entryMode);
      const totals = catTotals || [];
      setCategoryTotals(totals.map(([name, t]) => [name, Number(t)]));
      const sumFromCategories = totals.reduce((s, [, t]) => s + Number(t), 0);
      setMonthlyTotal(Number(sumFromCategories.toFixed(2)));
      const oppositeType = entryMode === "expense" ? "income" : "expense";
      const oppositeAmount = await getMonthlyTotal(userId, selectedMonth, selectedYear, oppositeType);
      setOppositeTotal(Number(oppositeAmount.toFixed(2)));
    } catch (err) {
      console.error(err);
      setError("Failed to load totals");
    }
  }, [userId, selectedMonth, selectedYear, entryMode]);

  useEffect(() => {
    if (userId) {
      fetchCategories();
      fetchExpenses();
      fetchTotalsForMonth();
    }
  }, [userId, fetchCategories, fetchExpenses, fetchTotalsForMonth, refreshKey]);

  const handleAddCategory = async () => {
    if (!newCategory.trim() || !userId) return;
    try {
      await addCategory(userId, newCategory.trim(), entryMode);
      setNewCategory("");
      setRefreshKey((value) => value + 1);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to add category");
    }
  };

  const handleSubmitEntry = async (mode) => {
    if (!expenseInput.description || !expenseInput.amount || !expenseInput.categoryId || !userId) return;

    const payload = {
      description: expenseInput.description.trim(),
      amount: parseFloat(expenseInput.amount),
      date: expenseInput.date || new Date().toISOString().slice(0, 10),
      categoryId: Number(expenseInput.categoryId),
      type: mode,
    };

    try {
      await addEntry(userId, payload);
      setExpenseInput({ description: "", amount: "", date: "", categoryId: "" });
      const expenseDate = new Date(payload.date);
      const expenseMonth = expenseDate.getMonth() + 1;
      const expenseYear = expenseDate.getFullYear();
      setSelectedMonth(expenseMonth);
      setSelectedYear(expenseYear);
      setEntryMode(mode);
      const data = await getExpenses(userId);
      setExpenses(data || []);
      const catTotals = await getCategoryTotalsForMonth(userId, expenseMonth, expenseYear, mode);
      const totals = catTotals || [];
      setCategoryTotals(totals.map(([name, t]) => [name, Number(t)]));
      const sumFromCategories = totals.reduce((s, [, t]) => s + Number(t), 0);
      setMonthlyTotal(Number(sumFromCategories.toFixed(2)));
      const oppositeType = mode === "expense" ? "income" : "expense";
      const oppositeAmount = await getMonthlyTotal(userId, expenseMonth, expenseYear, oppositeType);
      setOppositeTotal(Number(oppositeAmount.toFixed(2)));
      setRefreshKey((value) => value + 1);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(`Failed to add ${mode}`);
    }
  };

  if (loading) return <div className="app-loading">Loading...</div>;

  if (!isLoggedIn) return <LoginPage onLoginSuccess={handleLoginSuccess} />;

  const doughnutData = {
    labels: categoryTotals.map(([name]) => name),
    datasets: [
      {
        label: "Category Totals",
        data: categoryTotals.map(([, total]) => Number(total.toFixed(2))),
        backgroundColor: ["#4f46e5", "#0ea5e9", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#ec4899"],
        hoverOffset: 10,
      },
    ],
  };

  const selectedMonthName = new Date(0, selectedMonth - 1).toLocaleString("default", { month: "long" });
  const categoriesForMode = categories.filter((category) => category.type === entryMode);
  const availableCategories = categoriesForMode;
  const filteredExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);
    const expenseType = expense.type || "expense";
    return (
      expenseType === entryMode &&
      expenseDate.getMonth() + 1 === selectedMonth &&
      expenseDate.getFullYear() === selectedYear
    );
  });

  return (
    <div className={`app-shell theme-${theme}`}>
      <div className="app-container">
        <div className="top-bar">
          <div className="top-brand">
            <p className="eyebrow">Personal Finance</p>
            <h1>Expense Tracker</h1>
          </div>
          <div className="top-actions">
            <button onClick={toggleTheme} className="theme-toggle-btn">
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </button>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
        <div className="category-card card">
          <div className="category-card-left">
            <div className="mode-switch">
              <button
                className={entryMode === "expense" ? "mode-btn active" : "mode-btn"}
                onClick={() => setEntryMode("expense")}
              >
                Expense
              </button>
              <button
                className={entryMode === "income" ? "mode-btn active" : "mode-btn"}
                onClick={() => setEntryMode("income")}
              >
                Income
              </button>
            </div>
          </div>
          <div className="category-add">
            <input
              placeholder={`Add ${entryMode === "expense" ? "expense" : "income"} category`}
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button onClick={handleAddCategory}>Add Category</button>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="left-column">
            <div className="card left-summary-card">
              <div className="stats-grid left-stats-grid">
                <div className="chart-card">
                  <h3>Category Totals</h3>
                  {categoryTotals.length > 0 ? (
                    <div className="chart-wrapper">
                      <Doughnut data={doughnutData} />
                      <div className="chart-center">
                        <h4>{entryMode === "expense" ? "Expenses" : "Income"}</h4>
                        <p>₹{monthlyTotal.toFixed(2)}</p>
                        <small>
                          {entryMode === "expense" ? (
                            <>
                              Total Income:  <br/>  ₹{oppositeTotal.toFixed(2)} </>) : (
                            <>
                              Total Expenses:  <br />  ₹{oppositeTotal.toFixed(2)} </>)
                          }
                        </small>
                      </div>
                    </div>
                  ) : (
                    <p>No category totals this month</p>
                  )}
                </div>

                <div className="chart-card expense-card">
                  <div className="expense-card-header">
                    <h3>{entryMode === "expense" ? "Expenses" : "Income"} for {selectedMonthName} {selectedYear}</h3>
                    <div className="month-selector compact">
                      <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
                        {[...Array(12)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {new Date(0, i).toLocaleString("default", { month: "long" })}
                          </option>
                        ))}
                      </select>
                      <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
                        {[2023, 2024, 2025, 2026].map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <ul className="expense-list">
                    {filteredExpenses.length > 0 ? (
                      filteredExpenses.map((expense) => (
                        <li key={expense.id}>
                          <div>
                            <strong>{expense.description}</strong>
                            <div className="expense-meta">
                              <span>{expense.category?.name || "Uncategorized"}</span>
                              <span>{new Date(expense.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <span>₹{Number(expense.amount).toFixed(2)}</span>
                        </li>
                      ))
                    ) : (
                      <li className="empty-state">No expenses found</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="right-column">
            <div className="card">
              <h2>Add {entryMode === "expense" ? "Expense" : "Income"}</h2>
              <div className="input-group stacked">
                <input
                  placeholder="Description"
                  value={expenseInput.description}
                  onChange={(e) => setExpenseInput({ ...expenseInput, description: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={expenseInput.amount}
                  onChange={(e) => setExpenseInput({ ...expenseInput, amount: e.target.value })}
                />
                <input
                  type="date"
                  value={expenseInput.date}
                  onChange={(e) => setExpenseInput({ ...expenseInput, date: e.target.value })}
                />
                <select
                  value={expenseInput.categoryId}
                  onChange={(e) => setExpenseInput({ ...expenseInput, categoryId: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {availableCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                <button onClick={() => handleSubmitEntry(entryMode)}>
                  Add {entryMode === "expense" ? "Expense" : "Income"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="chart-row">
          <CategoryComparisonChart userId={userId} year={selectedYear} refreshKey={refreshKey} entryMode={entryMode} />
        </div>

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
