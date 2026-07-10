import { getStoredCategories, saveStoredCategories } from "./storage";

export const getCategories = async (userId) => {
  return getStoredCategories(userId);
};

export const addCategory = async (userId, name, type = "expense") => {
  const categories = getStoredCategories(userId);
  const existing = categories.find((category) => category.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    return existing;
  }

  const defaultStyles = type === "income"
    ? { color: "#16A34A", icon: "💰" }
    : { color: "#2563EB", icon: "🛒" };

  const newCategory = {
    id: Date.now(),
    name,
    type,
    color: defaultStyles.color,
    icon: defaultStyles.icon,
  };

  const updatedCategories = [...categories, newCategory];
  saveStoredCategories(userId, updatedCategories);
  return newCategory;
};
