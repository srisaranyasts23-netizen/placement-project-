import React from "react";
import "../styles/ExpenseItem.css";

function ExpenseItem({ expense, onEdit, onDelete }) {
  return (
    <div className="expense-item">
      <p>
        💵 {expense.amount} | {expense.title} | {expense.category} | {expense.type}
      </p>
      <div>
        <button onClick={() => onEdit(expense)}>✏️ Edit</button>
        <button onClick={() => onDelete(expense._id)}>🗑️ Delete</button>
      </div>
    </div>
  );
}

export default ExpenseItem;
