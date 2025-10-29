import React from "react";
import "../styles/ExpenseList.css";

function ExpenseList({ expenses, onEdit, onDelete }) {
  return (
    <div className="expense-list">
      {expenses.length === 0 ? (
        <p>No expenses yet</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Amount Included</th>
              <th>Category</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr
                key={exp._id}
                className={exp.type === "paid" ? "paid" : "received"}
              >
                <td>{exp.title}</td>
                <td>{exp.amount}</td>
                <td>{exp.category}</td>
                <td>{new Date(exp.date).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => onEdit(exp)}>✏️</button>
                  <button onClick={() => onDelete(exp._id)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ExpenseList;
