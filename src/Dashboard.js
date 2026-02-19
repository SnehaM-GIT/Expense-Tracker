// Dashboard.js
import React, { useState, useEffect } from "react";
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

export default function Dashboard({ onLogout }) {
  const userId = localStorage.getItem("userId");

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
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());


  const fetchCategories = async () => {
    const data = await getCategories(userId);
    console.log("Fetched categories:", data); 
    setCategories(data);
  };

  const fetchExpenses = async () => {
    const data = await getExpenses(userId);
    console.log("Fetched expenses:", data);
    setExpenses(data);
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    await addCategory(userId, newCategory);
    setNewCategory("");
    fetchCategories();
  };

  const handleAddExpense = async () => {
    if (
      !expenseInput.description ||
      !expenseInput.amount ||
      !expenseInput.date ||
      !expenseInput.categoryId
    )
      return;
    await addExpense(userId, expenseInput);
    setExpenseInput({
      description: "",
      amount: "",
      date: "",
      categoryId: ""
    });
    fetchExpenses();
  };

  const fetchTotalsForMonth = async () => {
    const totals = await getCategoryTotalsForMonth(userId, selectedMonth, selectedYear);
    const total = await getMonthlyTotal(userId, selectedMonth, selectedYear);
    setCategoryTotals(totals);
    setMonthlyTotal(total);
  };

  // ---- Effects ----
  useEffect(() => {
    fetchCategories();
    fetchExpenses();
    fetchTotalsForMonth();
  }, [selectedMonth, selectedYear]);

  // ---- UI ----
  return (
    <div className="p-6 max-w-2xl mx-auto text-center bg-green-50 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Expense Tracker</h1>
        <button
          onClick={onLogout}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      <h2 className="text-lg mb-2">Welcome, User #{userId}</h2>

      {/* Add Category */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Add Category</h3>
        <input
          type="text"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Category name"
          className="border p-2 rounded mr-2"
        />
        <button
          onClick={handleAddCategory}
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Add
        </button>
      </div>

      {/* Add Expense */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Add Expense</h3>
        <input
          type="text"
          placeholder="Description"
          value={expenseInput.description}
          onChange={(e) =>
            setExpenseInput({ ...expenseInput, description: e.target.value })
          }
          className="border p-2 rounded mr-2"
        />
        <input
          type="number"
          placeholder="Amount"
          value={expenseInput.amount}
          onChange={(e) =>
            setExpenseInput({ ...expenseInput, amount: e.target.value })
          }
          className="border p-2 rounded mr-2"
        />
        <input
          type="date"
          value={expenseInput.date}
          onChange={(e) =>
            setExpenseInput({ ...expenseInput, date: e.target.value })
          }
          className="border p-2 rounded mr-2"
        />
        <select
          value={expenseInput.categoryId}
          onChange={(e) =>
            setExpenseInput({ ...expenseInput, categoryId: e.target.value })
          }
          className="border p-2 rounded mr-2"
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          onClick={handleAddExpense}
          className="bg-green-500 text-white px-3 py-1 rounded"
        >
          Add Expense
        </button>
      </div>

      {/* Totals */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">
          Totals for {selectedMonth}/{selectedYear}
        </h3>
        <ul>
          {categoryTotals.map((t) => (
            <li key={t.categoryName}>
              {t.categoryName}: ₹{t.total}
            </li>
          ))}
        </ul>
        <p className="mt-2 font-bold">Monthly Total: ₹{monthlyTotal}</p>
      </div>
      {/* All Categories & Expenses*/}
<div className="mt-6 text-left bg-white p-4 rounded-lg shadow-md">
  <h3 className="font-semibold mb-2 text-lg">All Categories</h3>
  {categories.length > 0 ? (
    <ul className="list-disc pl-5">
      {categories.map((c) => (
        <li key={c.id} className="mb-1">
          {c.name}
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-gray-500">No categories yet.</p>
  )}

  <h3 className="font-semibold mb-2 text-lg mt-6">All Expenses</h3>
  {expenses.length > 0 ? (
    <ul className="list-disc pl-5">
      {expenses.map((e) => (
        <li key={e.id} className="mb-1">
          {e.description} — ₹{e.amount} ({new Date(e.date).toLocaleDateString()})
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-gray-500">No expenses yet.</p>
  )}
</div>
</div>
 );
}