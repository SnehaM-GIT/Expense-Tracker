import axios from "axios";
const API_URL = "http://localhost:8080/api/expenses";

export const getExpenses = async (userId) => {
 
  //only expense from user
  const res = await axios.get(API_URL, { params: { userId } });
  return res.data;
};

export const addExpense = async (userId, expenseData) => {
  const res = await axios.post(API_URL, {
    description: expenseData.description,
    amount: expenseData.amount,
    date: expenseData.date,
    category: { id: expenseData.categoryId },
    user: { id: userId }   
  });
  return res.data;
};

export const getMonthlyTotal = async (userId, month, year) => {
  const res = await axios.get(`${API_URL}/total/monthly`, {
    params: { userId, month, year },
  });
  return res.data;
};

export const getCategoryTotalsForMonth = async (userId, month, year) => {
  const res = await axios.get(`${API_URL}/total-by-category/monthly`, {
    params: { userId, month, year },
  });
  return res.data;
};