const STORAGE_KEYS = {
  users: "expenseTrackerUsers",
  categories: "expenseTrackerCategories",
  expenses: "expenseTrackerExpenses",
};

const getStoredValue = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Storage parse error", error);
    return null;
  }
};

const setStoredValue = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getUserStorageKey = (userId, baseKey) => `${baseKey}:${userId}`;

export const getStoredUsers = () => getStoredValue(STORAGE_KEYS.users) || [];

export const saveStoredUsers = (users) => setStoredValue(STORAGE_KEYS.users, users);

export const getStoredCategories = (userId) => {
  if (!userId) return [];
  return getStoredValue(getUserStorageKey(userId, STORAGE_KEYS.categories)) || [];
};

export const saveStoredCategories = (userId, categories) => {
  if (!userId) return;
  setStoredValue(getUserStorageKey(userId, STORAGE_KEYS.categories), categories);
};

export const getStoredExpenses = (userId) => {
  if (!userId) return [];
  return getStoredValue(getUserStorageKey(userId, STORAGE_KEYS.expenses)) || [];
};

export const saveStoredExpenses = (userId, expenses) => {
  if (!userId) return;
  setStoredValue(getUserStorageKey(userId, STORAGE_KEYS.expenses), expenses);
};
