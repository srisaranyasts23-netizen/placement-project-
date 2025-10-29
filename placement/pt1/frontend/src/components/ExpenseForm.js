import React, { useState, useEffect } from "react";
import { suggestCategory } from "../api/api";
import "../styles/ExpenseForm.css";

function ExpenseForm({ onSave, editingExpense }) {
  const [formData, setFormData] = useState({
    money: "",
    reason: "",
    category: "",
    type: "paid", // paid or received
  });
  const [suggestion, setSuggestion] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (editingExpense) setFormData(editingExpense);
  }, [editingExpense]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    setFormData({ money: "", reason: "", category: "", type: "paid" });
    setSuggestion("");
  };

  const handleSuggest = async () => {
    if (!formData.reason) return;
    try {
      setIsSuggesting(true);
      const { data } = await suggestCategory(formData.reason);
      if (data && data.category) {
        setSuggestion(data.category);
        // If no manual category chosen, auto-fill with suggestion
        if (!formData.category) {
          setFormData({ ...formData, category: data.category });
        }
      }
    } catch (e) {
      // ignore
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript || "";
      const match = transcript.match(/(\d+(?:\.\d+)?)/);
      let money = formData.money;
      let reason = formData.reason;
      if (match) {
        money = money || match[1];
        reason = reason || transcript.replace(match[0], "").trim();
      } else {
        reason = reason || transcript;
      }
      setFormData({ ...formData, money, reason });
    };

    recognition.start();
  };

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <input
        type="number"
        name="money"
        placeholder="Amount"
        value={formData.money}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="reason"
        placeholder="Reason"
        value={formData.reason}
        onChange={handleChange}
        required
      />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <select name="category" value={formData.category} onChange={handleChange}>
          <option value="">Select category</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Stationery">Stationery</option>
          <option value="Bills">Bills</option>
          <option value="Shopping">Shopping</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Other">Other</option>
        </select>
        <button type="button" onClick={handleSuggest} disabled={isSuggesting}>
          {isSuggesting ? "Suggesting..." : "Suggest category"}
        </button>
        <button type="button" onClick={handleVoice}>
          {listening ? "Listening..." : "Voice input"}
        </button>
        {suggestion && (
          <span style={{ fontSize: 12, color: "#555" }}>Suggested: {suggestion}</span>
        )}
      </div>
      <select name="type" value={formData.type} onChange={handleChange}>
        <option value="paid">Paid</option>
        <option value="received">Received</option>
      </select>
      <button type="submit">{editingExpense ? "Update" : "Add"} Expense</button>
    </form>
  );
}

export default ExpenseForm;
