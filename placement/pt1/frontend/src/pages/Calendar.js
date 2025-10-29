import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { fetchExpenses } from "../api/api";
import "../styles/Calendar.css"; // optional for better styling

// Utility: Get all days of current month
const getDaysInMonth = (month, year) => {
  const date = new Date(year, month, 1);
  const days = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

function Calendar() {
  const today = new Date();
  const [month] = useState(today.getMonth());
  const [year] = useState(today.getFullYear());
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    loadExpenses();
  }, []);

  // Fetch all expenses from backend
  const loadExpenses = async () => {
    try {
      const { data } = await fetchExpenses(); // get all expenses for logged-in user
      setExpenses(data);
    } catch (err) {
      console.error("Failed to load expenses:", err);
    }
  };

  const days = getDaysInMonth(month, year);

  // Aggregate expenses per day
  const dailyMetrics = {};
  const toLocalDateKey = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  days.forEach((day) => {
    const dateKey = toLocalDateKey(day);
    dailyMetrics[dateKey] = { spent: 0, received: 0 };
  });

  expenses.forEach((exp) => {
    const expDate = exp.date ? new Date(exp.date) : new Date();
    const dateKey = toLocalDateKey(expDate);
    if (!dailyMetrics[dateKey]) dailyMetrics[dateKey] = { spent: 0, received: 0 };
    if (exp.type === "paid") dailyMetrics[dateKey].spent += Number(exp.amount || exp.money || 0);
    if (exp.type === "received") dailyMetrics[dateKey].received += Number(exp.amount || exp.money || 0);
  });

  return (
    <div>
      <Navbar />
      <div className="calendar-container">
        <h2 className="calendar-title">
          📅 Calendar - {today.toLocaleString("default", { month: "long" })}{" "}
          {year}
        </h2>

        <div className="calendar-grid">
          {days.map((day, index) => {
            const dateKey = toLocalDateKey(day);
            const metrics = dailyMetrics[dateKey] || { spent: 0, received: 0 };
            const deficit = metrics.spent - metrics.received;

            return (
              <div
                key={index}
                className={`calendar-day ${deficit > 0 ? "deficit" : "surplus"}`}
              >
                <strong>{day.getDate()}</strong>
                <div className="calendar-metrics">
                  <p>💸 Spent: {metrics.spent}</p>
                  <p>💰 Received: {metrics.received}</p>
                  <p>
                    📉 Deficit:{" "}
                    <span className={deficit > 0 ? "red-text" : "green-text"}>
                      {deficit}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Calendar;
