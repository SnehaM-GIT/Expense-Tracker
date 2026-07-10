import { getStoredCategories, saveStoredCategories } from "./storage";

export const getCategories = async (userId) => {
  return getStoredCategories(userId);
};

export const addCategory = async (userId, name) => {
  const categories = getStoredCategories(userId);
  const existing = categories.find((category) => category.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    return existing;
  }

  const newCategory = {
    id: Date.now(),
    name,
    color: "#4f46e5",
    icon: "📁",
  };

  const updatedCategories = [...categories, newCategory];
  saveStoredCategories(userId, updatedCategories);
  return newCategory;
};
