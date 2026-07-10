import { getStoredCategories, getStoredExpenses, saveStoredExpenses } from "./storage";

export const getExpenses = async (userId) => {
  return getStoredExpenses(userId);
};

export const addExpense = async (userId, expenseData) => {
  const expenses = getStoredExpenses(userId);
  const categories = getStoredCategories(userId);
  const category = categories.find((item) => item.id === expenseData.categoryId);

  const newExpense = {
    id: Date.now(),
    description: expenseData.description,
    amount: Number(expenseData.amount),
    date: expenseData.date,
    categoryId: expenseData.categoryId,
    category: category ? { id: category.id, name: category.name } : null,
    userId,
  };

  const updatedExpenses = [...expenses, newExpense];
  saveStoredExpenses(userId, updatedExpenses);
  return newExpense;
};

export const getMonthlyTotal = async (userId, month, year) => {
  const expenses = getStoredExpenses(userId);
  return expenses
    .filter((expense) => {
      const date = new Date(expense.date);
      return date.getMonth() + 1 === Number(month) && date.getFullYear() === Number(year);
    })
    .reduce((sum, expense) => sum + Number(expense.amount), 0);
};

export const getCategoryTotalsForMonth = async (userId, month, year) => {
  const expenses = getStoredExpenses(userId);
  const categories = getStoredCategories(userId);

  const totals = categories
    .map((category) => {
      const total = expenses
        .filter((expense) => {
          const date = new Date(expense.date);
          return (
            expense.categoryId === category.id &&
            date.getMonth() + 1 === Number(month) &&
            date.getFullYear() === Number(year)
          );
        })
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

      return [category.name, Number(total.toFixed(2))];
    })
    .filter(([, total]) => total > 0);

  return totals;
};