import React, { useState } from "react";
import "../styles/Auth.css";
import { loginUser } from "../api/api";
import { useNavigate } from "react-router-dom";
import axios from "axios";


function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleNotificationPermission = async () => {
    try {
      // Request permission
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        // Example: get a mock notification ID (replace with Firebase token if using)
        const notificationId = "browser-token-" + Date.now();

        // Send to backend
        await axios.post(
          "http://localhost:5000/api/save-noti-id",
          { notificationId },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
              "Content-Type": "application/json",
            },
          }
        );

        console.log("Notification ID saved successfully!");
      }
    } catch (err) {
      console.error("Notification permission failed:", err);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await loginUser(formData);
      console.log("Login Success:", response.data);

      // Save token & user data
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("fullName", response.data.fullName);
      localStorage.setItem("userId", response.data.userId);

      // 🔹 Ask for notification permission
      handleNotificationPermission();

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("Login Failed:", err.response?.data);
      setError("wrong password or email. try again");
    }
  };

  return (
    <div className="auth-container">
      <h2>Login</h2>
      {error && (
        <div className="modal-overlay" onClick={() => setError("") }>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Login Failed</h3>
            <p>{error}</p>
            <button onClick={() => setError("")}>OK</button>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
