// import axios from "axios";

// const API = axios.create({
//   baseURL: "http://localhost:5000/api",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// // ✅ Function to get token from localStorage and set headers
// const authHeader = () => {
//   const token = localStorage.getItem("token");
//   return { Authorization: token ? `Bearer ${token}` : "" };
// };

// // ==================== Expense Routes ====================
// export const fetchExpenses = () => API.get("/expenses", { headers: authHeader() });
// export const addExpense = (expense) => API.post("/expenses", expense, { headers: authHeader() });
// export const updateExpense = (id, expense) => API.put(`/expenses/${id}`, expense, { headers: authHeader() });
// export const deleteExpense = (id) => API.delete(`/expenses/${id}`, { headers: authHeader() });

// // ==================== Auth Routes ====================
// export const loginUser = (credentials) => API.post("/auth/login", credentials);
// export const signupUser = (userData) => API.post("/auth/signup", userData);




import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Function to get token from localStorage and set headers
const authHeader = () => {
  const token = localStorage.getItem("token");
  return { Authorization: token ? `Bearer ${token}` : "" };
};

// ==================== Expense Routes ====================
export const fetchExpenses = () => API.get("/expenses", { headers: authHeader() });
export const addExpense = (expense) => API.post("/expenses", expense, { headers: authHeader() });
export const updateExpense = (id, expense) => API.put(`/expenses/${id}`, expense, { headers: authHeader() });
export const deleteExpense = (id) => API.delete(`/expenses/${id}`, { headers: authHeader() });

// ==================== Auth Routes ====================
export const loginUser = (credentials) => API.post("/auth/login", credentials);
export const signupUser = (userData) => API.post("/auth/signup", userData);

// ==================== Settings Routes ====================
export const sendOtp = () => API.get("/send-otp", { headers: authHeader() });

export const verifyOtp = (otp) =>
  API.put("/verify-otp", { otp }, { headers: authHeader() });

export const changeName = (newName) =>
  API.put("/change-name", { new_name: newName }, { headers: authHeader() });

export const changePassword = (newPassword) =>
  API.put("/change-password", { new_password: newPassword }, { headers: authHeader() });

export const setLimit = (limit) =>
  API.put("/set-limit", { limit }, { headers: authHeader() });

// ==================== Alerts ====================
export const sendOverspendAlert = (payload) =>
  API.post("/expenses/overspend-alert", payload, { headers: authHeader() });

// ==================== Analytics ====================
export const getAnalytics = ({ start, end }) =>
  API.get(`/expenses/analytics`, {
    params: { start, end },
    headers: authHeader(),
  });

// ==================== AI Suggestions ====================
export const suggestCategory = (reason) =>
  API.post(
    "/expenses/suggest-category",
    { reason },
    { headers: authHeader() }
  );

// ==================== Insights & Limits ====================
export const getInsights = () => API.get("/expenses/insights", { headers: authHeader() });
export const setCategoryLimits = (category_limits) =>
  API.put("/set-category-limits", { category_limits }, { headers: authHeader() });
export const getCategoryLimits = () => API.get("/category-limits", { headers: authHeader() });