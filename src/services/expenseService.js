import { getStoredCategories, getStoredExpenses, saveStoredExpenses } from "./storage";

export const getExpenses = async (userId) => {
  return getStoredExpenses(userId);
};

export const addEntry = async (userId, entryData) => {
  const expenses = getStoredExpenses(userId);
  const categories = getStoredCategories(userId);
  const category = categories.find((item) => item.id === entryData.categoryId);

  const newEntry = {
    id: Date.now(),
    description: entryData.description,
    amount: Number(entryData.amount),
    date: entryData.date,
    categoryId: entryData.categoryId,
    category: category ? { id: category.id, name: category.name } : null,
    type: entryData.type || "expense",
    userId,
  };

  const updatedExpenses = [...expenses, newEntry];
  saveStoredExpenses(userId, updatedExpenses);
  return newEntry;
};

export const getMonthlyTotal = async (userId, month, year, type) => {
  const expenses = getStoredExpenses(userId);
  return expenses
    .filter((expense) => {
      const date = new Date(expense.date);
      const dateMatches = date.getMonth() + 1 === Number(month) && date.getFullYear() === Number(year);
      const expenseType = expense.type || "expense";
      return dateMatches && (!type || expenseType === type);
    })
    .reduce((sum, expense) => sum + Number(expense.amount), 0);
};

export const getCategoryTotalsForMonth = async (userId, month, year, type) => {
  const expenses = getStoredExpenses(userId);
  const categories = getStoredCategories(userId);

  const totals = categories
    .map((category) => {
      const total = expenses
        .filter((expense) => {
          const date = new Date(expense.date);
          const expenseType = expense.type || "expense";
          return (
            expense.categoryId === category.id &&
            date.getMonth() + 1 === Number(month) &&
            date.getFullYear() === Number(year) &&
            (!type || expenseType === type)
          );
        })
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      return [category.name, Number(total.toFixed(2))];
    })
    .filter(([, total]) => total > 0);

  return totals;
};