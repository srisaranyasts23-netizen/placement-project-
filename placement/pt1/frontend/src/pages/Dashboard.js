import React, { useEffect, useState } from "react";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import Navbar from "../components/Navbar";
import { fetchExpenses, addExpense, updateExpense, deleteExpense, sendOverspendAlert } from "../api/api";
import "../styles/Dashboard.css";

function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [editingExpense, setEditingExpense] = useState(null);
  const [summary, setSummary] = useState({ received: 0, paid: 0, balance: 0, status: "" });
  const [overspendInfo, setOverspendInfo] = useState({ show: false, label: "", count: 0 });
  const [alertedItems, setAlertedItems] = useState(new Set()); // Track items that have already triggered alerts today

  useEffect(() => {
    loadExpenses();
  }, []);

  // Reset alerted items at the start of a new day
  useEffect(() => {
    const checkNewDay = () => {
      const today = new Date().toDateString();
      const lastAlertDate = localStorage.getItem('lastAlertDate');
      
      if (lastAlertDate !== today) {
        setAlertedItems(new Set());
        localStorage.setItem('lastAlertDate', today);
      }
    };

    checkNewDay();
    // Check every minute to catch day changes
    const interval = setInterval(checkNewDay, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const loadExpenses = async () => {
    const { data } = await fetchExpenses();
    setExpenses(data);
    calculateSummary(data);
    checkOverspending(data);
  };

  const calculateSummary = (data) => {
    console.log(data)
    const received = data
      .filter((exp) => exp.type === "received")
      .reduce((acc, exp) => acc + exp.amount, 0);

    const paid = data
      .filter((exp) => exp.type === "paid")
      .reduce((acc, exp) => acc + exp.amount, 0);

    const balance = received - paid;
    const status = balance >= 0 ? "Profit (Favour)" : "Loss (Deficit)";

    setSummary({ received, paid, balance, status });
  };

  const handleSave = async (expense) => {
    if (editingExpense) {
      await updateExpense(editingExpense._id, expense);
      setEditingExpense(null);
    } else {
      await addExpense(expense);
    }
    // Immediately check with a fresh load so modal appears right after add/update
    await loadExpenses();
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
  };

  const handleDelete = async (id) => {
    await deleteExpense(id);
    loadExpenses();
  };

  const checkOverspending = (data) => {
    // Enhanced overspending check with smart alerting:
    // 1. Only tracks TODAY's expenses
    // 2. Counts how many times each item was purchased today
    // 3. Only shows alerts for NEW items that cross the 3-purchase limit
    // 4. Shows ALL overspent items in the alert (cumulative)
    // 5. Tracks alerted items to prevent spam
    // 6. Resets tracking at the start of each new day
    const allExpenses = Array.isArray(data) ? data : [];
    if (allExpenses.length === 0) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Filter expenses for today only
    const todayExpenses = allExpenses.filter(exp => {
      const expenseDate = new Date(exp.date);
      return expenseDate >= today && expenseDate < tomorrow;
    });

    if (todayExpenses.length === 0) return;

    const countByTitle = {};
    const overspentItems = [];

    for (const exp of todayExpenses) {
      const titleKeyRaw = (exp.title || "").toString().trim();
      const titleKey = titleKeyRaw.toLowerCase();

      if (titleKey) {
        countByTitle[titleKey] = (countByTitle[titleKey] || 0) + 1;
        if (countByTitle[titleKey] > 3) {
          overspentItems.push(titleKeyRaw);
        }
      }
    }

    // Remove duplicates and get all overspent items
    const uniqueOverspentItems = [...new Set(overspentItems)];
    
    if (uniqueOverspentItems.length > 0) {
      // Check if there are any NEW items that haven't been alerted about yet
      const newOverspentItems = uniqueOverspentItems.filter(item => 
        !alertedItems.has(item.toLowerCase())
      );
      
      // If there are new overspent items, show alert and update alerted items
      if (newOverspentItems.length > 0) {
        // Add new items to alerted set
        const newAlertedSet = new Set(alertedItems);
        newOverspentItems.forEach(item => {
          newAlertedSet.add(item.toLowerCase());
        });
        setAlertedItems(newAlertedSet);
        
        // Show alert with ALL overspent items (not just new ones)
        const message = uniqueOverspentItems.length === 1 
          ? `You are spending more on ${uniqueOverspentItems[0]} today`
          : `You are spending more on ${uniqueOverspentItems.join(' and ')} today`;
        
        setOverspendInfo({ 
          show: true, 
          label: message, 
          count: uniqueOverspentItems.length 
        });
        
        try {
          sendOverspendAlert({ 
            items: uniqueOverspentItems, 
            count: uniqueOverspentItems.length 
          });
        } catch (e) {
          console.error('Failed to send overspend alert:', e);
        }
      }
    } else {
      // Reset alerted items if no items are overspent
      setAlertedItems(new Set());
      setOverspendInfo({ show: false, label: "", count: 0 });
    }
  };

  return (
    <div>
      <Navbar />

      {/* ✅ Compact summary row */}
      <div className="stats-row">
        <div className="stat-card received">
          <h4>Received</h4>
          <p>₹ {summary.received}</p>
        </div>
        <div className="stat-card paid">
          <h4>Paid</h4>
          <p>₹ {summary.paid}</p>
        </div>
        <div className={`stat-card ${summary.balance >= 0 ? "profit" : "loss"}`}>
          <h4>Balance</h4>
          <p>₹ {summary.balance}</p>
          <small>{summary.status}</small>
        </div>
      </div>

      <ExpenseForm onSave={handleSave} editingExpense={editingExpense} />
      <ExpenseList expenses={expenses} onEdit={handleEdit} onDelete={handleDelete} />

      {overspendInfo.show && (
        <div className="modal-overlay" onClick={() => setOverspendInfo({ show: false, label: "", count: 0 })}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Daily Spending Alert 🚨</h3>
            <p>
              {overspendInfo.label}
            </p>
            <p style={{fontSize: '14px', color: '#666', marginTop: '10px'}}>
              Consider reviewing your spending habits.
            </p>
            <button onClick={() => setOverspendInfo({ show: false, label: "", count: 0 })}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

