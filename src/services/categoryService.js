
import axios from "axios";

const API_URL = "http://localhost:8080/api/categories";

export const getCategories = async (userId) => {
  const response = await axios.get(API_URL, { params: { userId } });
  return response.data;
};

export const addCategory = async (userId, name) => {
  const response = await axios.post(`${API_URL}?userId=${userId}`, {
    name,
    color: "#ffffff", 
    icon: "📁"
  });
  return response.data;
};
