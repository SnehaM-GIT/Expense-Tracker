// App.js
import "./App.css";
import React, { useState, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import {
  getCategories,
  addCategory
} from "./services/categoryService";
import {
  getExpenses,
  addExpense,
  getCategoryTotalsForMonth,
  getMonthlyTotal
} from "./services/expenseService";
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
    categoryId: ""
  });
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [error, setError] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  
  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    const storedUserId = localStorage.getItem("userId");
    if (loggedIn === "true" && storedUserId) {
      setIsLoggedIn(true);
      setUserId(parseInt(storedUserId));
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUserId) => {
    setIsLoggedIn(true);
    setUserId(loggedInUserId);
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userId", loggedInUserId);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserId(null);
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userId");
  };

  //Get login
  const fetchCategories = async () => {
    try {
      const data = await getCategories(userId);
      setCategories((data || []).filter((c) => c != null));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories");
    }
  };

  const fetchExpenses = async () => {
    try {
      const data = await getExpenses(userId);
      setExpenses(data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load expenses");
    }
  };

  const fetchTotalsForMonth = async () => {
    try {
      const catTotals = await getCategoryTotalsForMonth(userId, selectedMonth, selectedYear);
      const total = await getMonthlyTotal(userId, selectedMonth, selectedYear);
      setCategoryTotals(catTotals || []);
      setMonthlyTotal(total || 0);
    } catch (err) {
      console.error(err);
      setError("Failed to load totals");
    }
  };

  useEffect(() => {
    if (userId) {
      fetchCategories();
      fetchExpenses();
      fetchTotalsForMonth();
    }
  }, [userId, selectedMonth, selectedYear]);

  // functions
  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      await addCategory(userId, newCategory);
      setNewCategory("");
      fetchCategories();
      fetchTotalsForMonth();
    } catch (err) {
      console.error(err);
      setError("Failed to add category (might already exist)");
    }
  };

  const handleAddExpense = async () => {
    if (!expenseInput.description || !expenseInput.amount || !expenseInput.categoryId) return;

    const payload = {
      description: expenseInput.description,
      amount: parseFloat(expenseInput.amount),
      date: expenseInput.date || new Date().toISOString().slice(0, 10),
      categoryId: parseInt(expenseInput.categoryId)
    };

    try {
      await addExpense(userId, payload);
      setExpenseInput({ description: "", amount: "", date: "", categoryId: "" });
      fetchExpenses();
      fetchTotalsForMonth();
    } catch (err) {
      console.error(err);
      setError("Failed to add expense");
    }
  };

  if (loading) return <div>Loading...</div>;

  if (!isLoggedIn) return <LoginPage onLoginSuccess={handleLoginSuccess} />;

  // Doughnut graph
  const doughnutData = {
    labels: categoryTotals.map(([name]) => name),
    datasets: [
      {
        label: "Category Totals",
        data: categoryTotals.map(([_, total]) => total.toFixed(2)),
        backgroundColor: [
          "#4dc9f6",
          "#f67019",
          "#f53794",
          "#537bc4",
          "#acc236",
          "#166a8f",
          "#00a950"
        ],
        hoverOffset: 10
      }
    ]
  };

  const selectedMonthName = new Date(0, selectedMonth - 1).toLocaleString("default", { month: "long" });

  
  return (
    <div className="app-container">
      <button
        onClick={handleLogout}
        style={{ float: "right", backgroundColor: "#ff4d4f", marginBottom: "10px" }}
      >
        Logout
      </button>

      <h1>Expense Tracker</h1>

      {/* Add Category */}
      <div className="input-group">
        <input
          placeholder="New category"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button onClick={handleAddCategory}>Add Category</button>
      </div>

      {/* Add Expense */}
      <div className="input-group">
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
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button onClick={handleAddExpense}>Add Expense</button>
      </div>

      {/* Month Selector */}
      <div className="month-selector">
        <select value={selectedMonth} onChange={e => setSelectedMonth(parseInt(e.target.value))}>
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(0, i).toLocaleString("default", { month: "long" })}
            </option>
          ))}
        </select>
        <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))}>
          {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Doughnut Chart */}
      <h2>Category Totals ({selectedMonthName} {selectedYear})</h2>
      {categoryTotals.length > 0 ? (
        <div className="chart-wrapper">
          <Doughnut data={doughnutData} />
          <div className="chart-center">
            <h3>Total</h3>
            <p>₹{monthlyTotal?.toFixed(2) || "0.00"}</p>
          </div>
        </div>
      ) : (
        <p>No category totals this month</p>
      )}

      {/* Comparison Chart */}
      <CategoryComparisonChart userId={userId} year={selectedYear} />

      {/* Expenses List */}
 {/* Expenses List */}
<h2>Expenses for {selectedMonthName} {selectedYear}</h2>
<ul>
  {expenses.length > 0 ? (
    expenses
      .filter((e) => {
        const date = new Date(e.date);
        return (
          date.getMonth() + 1 === selectedMonth &&
          date.getFullYear() === selectedYear
        );
      })
      .map((e) => (
        <li key={e.id}>
          {e.description} - ₹{e.amount} ({e.category?.name || "No Category"})
        </li>
      ))
  ) : (
    <li>No expenses found</li>
  )}
</ul>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
