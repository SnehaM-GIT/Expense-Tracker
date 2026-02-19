import axios from "axios";

const API_URL = "http://localhost:8080/api/categories";

export const getCategories = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const addCategory = async (name) => {
  const response = await axios.post(`${API_URL}?userId=1`, { name });
  return response.data;
};