import React from "react";
import "../styles/About.css";
import Navbar from "../components/Navbar";


function About() {
  return (
    <div className="about-page">
      <Navbar />

      <img src="https://img.freepik.com/premium-photo/man-calculating-household-expenses-with-utility-bills-cash-wooden-table-budgeting-financial-management-concept-home-finance-bill-payment_210545-25903.jpg" alt="alkj gm"/>

      <h2>Welcome to Expense Tracker 💰</h2>
      <p>
        Expense Tracker is a user-friendly web application that helps you manage
        your finances effectively. You can:
      </p>
      <ul>
        <li>Add your daily expenses and income with details like amount, reason, category, and date.</li>
        <li>Edit or delete any previous entry.</li>
        <li>View your expenses in a clear, color-coded table (red for paid, green for received).</li>
        <li>Track your financial habits and understand where your money goes.</li>
        <li>Use secure login/signup to keep your data private.</li>
      </ul>
      <p>
        Whether you’re budgeting for personal finance or keeping track of business
        expenses, this application makes it simple, clear, and efficient.
      </p>

      <div className="circles-container">
        <div className="circles circle1">
          <p>Track it. Save it. Own it.</p>
        </div>
        <div className="circles circle2">
          <p>Spend smart, live better.</p>
        </div>
        <div className="circles circle1">
          <p>Your money, your control.</p>
        </div>
        
      </div>

    </div>
  );
}

export default About;
