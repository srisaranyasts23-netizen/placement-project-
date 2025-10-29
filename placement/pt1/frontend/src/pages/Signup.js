import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";
import { signupUser } from "../api/api";


function Signup() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Signup data:", formData);
    try {
      const response = await signupUser(formData);
      console.log("Signup Success:", response.data);
      setMessage("You have signed up");
      // Show a modal popup and then redirect
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      console.error("Signup Failed:", err.response.data);
    }
  };

  return (
    <div className="auth-container">
      <h2>Signup</h2>
      {message && (
        <div className="modal-overlay" onClick={() => setMessage("") }>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Success</h3>
            <p>{message}</p>
            <button onClick={() => setMessage("")}>OK</button>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
        <button type="submit">Signup</button>
      </form>
    </div>
  );
}

export default Signup;
