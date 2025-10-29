import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";

import { fetchExpenses, getAnalytics, getInsights, setCategoryLimits, getCategoryLimits } from "../api/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement
);

function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [insights, setInsights] = useState(null);
  const [limits, setLimits] = useState({});
  const [mode, setMode] = useState("monthly"); // monthly | yearly
  const [compare, setCompare] = useState({ enabled: false, a: "", b: "" }); // YYYY-MM or YYYY
  const [search, setSearch] = useState({ q: "", category: "", from: "", to: "" });

  useEffect(() => {
    const loadExpenses = async () => {
      const { data } = await fetchExpenses();
      setExpenses(data);
    };
    const loadLimits = async () => {
      try {
        const { data } = await getCategoryLimits();
        setLimits(data.category_limits || {});
      } catch {}
    };
    loadExpenses();
    loadLimits();
  }, []);

  useEffect(() => {
    const loadAnalytics = async () => {
      // Default to last 30 days
      const endDate = end || new Date().toISOString().split("T")[0];
      const startDate = start || new Date(Date.now() - 29 * 86400000).toISOString().split("T")[0];
      const { data } = await getAnalytics({ start: startDate, end: endDate });
      setAnalytics(data);
    };
    loadAnalytics();
  }, [start, end]);

  useEffect(() => {
    const loadInsights = async () => {
      try {
        const { data } = await getInsights();
        setInsights(data);
      } catch {}
    };
    loadInsights();
  }, []);

  // Pie chart data (Income vs Expense)
  const totalReceived = expenses
    .filter((e) => e.type === "received")
    .reduce((acc, e) => acc + e.amount, 0);

  const totalPaid = expenses
    .filter((e) => e.type === "paid")
    .reduce((acc, e) => acc + e.amount, 0);


    const paidExpenses = expenses.filter((e) => e.type === "paid");

const categoryMap = {};
paidExpenses.forEach((e) => {
  if (categoryMap[e.category]) {
    categoryMap[e.category] += e.amount;
  } else {
    categoryMap[e.category] = e.amount;
  }
});

const categoryLabels = Object.keys(categoryMap);
const categoryData = Object.values(categoryMap);

const categoryPieData = {
  labels: categoryLabels,
  datasets: [
    {
      data: categoryData,
      backgroundColor: [
        "#f44336", "#4caf50", "#2196f3", "#ff9800", "#9c27b0", "#00bcd4",
      ],
    },
  ],
};
  const pieData = {
    labels: ["Received", "Paid"],
    datasets: [
      {
        data: [totalReceived, totalPaid],
        backgroundColor: ["#4caf50", "#f44336"],
      },
    ],
  };

  // Last 7 days labels
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });

  // Line graph data
  const dailyPaid = last7Days.map((day) =>
    expenses
      .filter(
        (e) => e.type === "paid" && e.date.split("T")[0] === day
      )
      .reduce((acc, e) => acc + e.amount, 0)
  );

  const dailyReceived = last7Days.map((day) =>
    expenses
      .filter(
        (e) => e.type === "received" && e.date.split("T")[0] === day
      )
      .reduce((acc, e) => acc + e.amount, 0)
  );

  const linePaidData = {
    labels: last7Days,
    datasets: [
      {
        label: "Paid",
        data: dailyPaid,
        borderColor: "#f44336",
        backgroundColor: "rgba(244,67,54,0.3)",
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const lineReceivedData = {
    labels: last7Days,
    datasets: [
      {
        label: "Received",
        data: dailyReceived,
        borderColor: "#4caf50",
        backgroundColor: "rgba(76,175,80,0.3)",
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const mergedLineData = {
  labels: last7Days,
  datasets: [
    {
      label: "Paid",
      data: dailyPaid,
      borderColor: "#f44336",
      backgroundColor: "rgba(244,67,54,0.3)",
      fill: true,
      tension: 0.3,
    },
    {
      label: "Received",
      data: dailyReceived,
      borderColor: "#4caf50",
      backgroundColor: "rgba(76,175,80,0.3)",
      fill: true,
      tension: 0.3,
    },
  ],
};

  // ===== Monthly and Yearly aggregations =====
  const byMonth = React.useMemo(() => {
    const map = {};
    for (const e of expenses) {
      const key = new Date(e.date).toISOString().slice(0,7);
      map[key] = map[key] || { paid: 0, received: 0 };
      map[key][e.type] += e.amount;
    }
    const keys = Object.keys(map).sort();
    return { labels: keys, paid: keys.map(k => map[k].paid), received: keys.map(k => map[k].received) };
  }, [expenses]);

  const byYear = React.useMemo(() => {
    const map = {};
    for (const e of expenses) {
      const key = new Date(e.date).getFullYear();
      map[key] = map[key] || { paid: 0, received: 0 };
      map[key][e.type] += e.amount;
    }
    const keys = Object.keys(map).sort();
    return { labels: keys, paid: keys.map(k => map[k].paid), received: keys.map(k => map[k].received) };
  }, [expenses]);

  const trendData = mode === "monthly" ? byMonth : byYear;

  const trendLineData = {
    labels: trendData.labels,
    datasets: [
      { label: "Paid", data: trendData.paid, borderColor: "#f44336", backgroundColor: "rgba(244,67,54,0.3)", fill: true, tension: 0.3 },
      { label: "Received", data: trendData.received, borderColor: "#4caf50", backgroundColor: "rgba(76,175,80,0.3)", fill: true, tension: 0.3 },
    ],
  };

  // ===== Comparison (two months/years) =====
  const compareResult = React.useMemo(() => {
    if (!compare.enabled || !compare.a || !compare.b) return null;
    const agg = (key) => expenses.filter(e => (mode === "monthly" ? new Date(e.date).toISOString().slice(0,7) === key : String(new Date(e.date).getFullYear()) === key));
    const sum = (arr, type) => arr.filter(e => e.type === type).reduce((a,b)=>a+b.amount,0);
    const aArr = agg(compare.a);
    const bArr = agg(compare.b);
    const aPaid = sum(aArr, "paid"), aRec = sum(aArr, "received");
    const bPaid = sum(bArr, "paid"), bRec = sum(bArr, "received");
    return { a: { paid: aPaid, received: aRec }, b: { paid: bPaid, received: bRec } };
  }, [compare, expenses, mode]);

  // ===== Category Heatmap (simple table with intensity) =====
  const heatmap = React.useMemo(() => {
    const map = {};
    for (const e of expenses) {
      if (e.type !== "paid") continue;
      const m = new Date(e.date).toISOString().slice(0,7);
      map[m] = map[m] || {};
      map[m][e.category] = (map[m][e.category] || 0) + e.amount;
    }
    const months = Object.keys(map).sort();
    const cats = Array.from(new Set(months.flatMap(m => Object.keys(map[m]))));
    // max value for color scaling
    let max = 0;
    months.forEach(m => cats.forEach(c => { max = Math.max(max, map[m][c] || 0); }));
    return { months, cats, values: map, max };
  }, [expenses]);

  // ===== Smart Search =====
  const filtered = React.useMemo(() => {
    return expenses.filter(e => {
      if (search.q && !(`${e.title}`.toLowerCase().includes(search.q.toLowerCase()))) return false;
      if (search.category && e.category !== search.category) return false;
      if (search.from && new Date(e.date) < new Date(search.from)) return false;
      if (search.to && new Date(e.date) > new Date(search.to + 'T23:59:59')) return false;
      return true;
    }).slice(0, 100);
  }, [expenses, search]);


  return (
    <div>
      <Navbar />
      <div style={{ maxWidth: "1000px", margin: "20px auto" }}>
        <h2 style={{ textAlign: "center" }}>Reports</h2>
        {/* Top actions */}
        <div style={{ display: "flex", gap: 12, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <label>View:</label>
            <select value={mode} onChange={(e)=>setMode(e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <button onClick={()=>window.print()}>Print / Save as PDF</button>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "#555" }}>Start date</label>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "#555" }}>End date</label>
            <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <button onClick={() => { setStart(""); setEnd(""); }}>Last 30 days</button>
        </div>

        <div
  style={{
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
  }}
>
  {/* Overall Income vs Expense */}
  <div style={{ flex: "1 1 45%", minWidth: "250px", maxWidth: "400px" }}>
    <h3 style={{ textAlign: "center" }}>Overall Income vs Expense</h3>
    <div style={{ height: "300px" }}>
      <Pie data={pieData} options={{ maintainAspectRatio: false }} />
    </div>
  </div>

  {/* Paid Amount by Category */}
  <div style={{ flex: "1 1 45%", minWidth: "250px", maxWidth: "400px" }}>
    <h3 style={{ textAlign: "center" }}>Paid Amount by Category</h3>
    <div style={{ height: "300px" }}>
      <Pie data={categoryPieData} options={{ maintainAspectRatio: false }} />
    </div>
  </div>
</div>



        {/* Two line charts side by side */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "20px",
            flexWrap: "wrap",
          }}
        >
          {/* <div style={{ flex: "1 1 45%", minWidth: "300px" }}>
            <h3 style={{ textAlign: "center" }}>Paid (Last 7 Days)</h3>
            <Line data={linePaidData} />
          </div>
          <div style={{ flex: "1 1 45%", minWidth: "300px" }}>
            <h3 style={{ textAlign: "center" }}>Received (Last 7 Days)</h3>
            <Line data={lineReceivedData} />
          </div> */}

          <div style={{ maxWidth: "700px", margin: "0 auto", marginTop: "40px" }}>
            <h3 style={{ textAlign: "center" }}>{mode === 'monthly' ? 'Monthly' : 'Yearly'} Trend</h3>
            <Line data={trendLineData} />
          </div>

        </div>

        {/* Analytics summary and table */}
        {analytics && (
          <div style={{ marginTop: 32 }}>
            <h3>Summary</h3>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: "#666" }}>Paid</div>
                <div style={{ fontWeight: 600 }}>₹ {analytics.totals.paid}</div>
              </div>
              <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: "#666" }}>Received</div>
                <div style={{ fontWeight: 600 }}>₹ {analytics.totals.received}</div>
              </div>
              <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: "#666" }}>Balance</div>
                <div style={{ fontWeight: 600, color: analytics.totals.balance >= 0 ? "#2e7d32" : "#c62828" }}>
                  ₹ {analytics.totals.balance}
                </div>
              </div>
            </div>

            <h3 style={{ marginTop: 24 }}>Top Items (Paid)</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>Item</th>
                    <th style={{ textAlign: "right", padding: 8, borderBottom: "1px solid #eee" }}>Count</th>
                    <th style={{ textAlign: "right", padding: 8, borderBottom: "1px solid #eee" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topItems.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: 8, borderBottom: "1px solid #f5f5f5" }}>{row.title}</td>
                      <td style={{ padding: 8, textAlign: "right", borderBottom: "1px solid #f5f5f5" }}>{row.count}</td>
                      <td style={{ padding: 8, textAlign: "right", borderBottom: "1px solid #f5f5f5" }}>₹ {row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 16 }}>
              <button onClick={() => {
                // export CSV of byCategory
                const headers = ["Category", "Total"];
                const rows = analytics.byCategory.map((c) => [c.category, c.total]);
                const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "category_breakdown.csv";
                a.click();
                URL.revokeObjectURL(url);
              }}>Export Category CSV</button>
            </div>
          </div>
        )}

        {/* Insights */}
        {insights && (
          <div style={{ marginTop: 32 }}>
            <h3>Insights</h3>
            {insights.alerts.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h4>Category Limit Alerts</h4>
                <ul>
                  {insights.alerts.map((a, idx) => (
                    <li key={idx}> {a.category}: ₹ {a.total} (limit ₹ {a.limit}) </li>
                  ))}
                </ul>
              </div>
            )}

            {insights.anomalies.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h4>Unusual Spending</h4>
                <ul>
                  {insights.anomalies.map((a, idx) => (
                    <li key={idx}> {a.category}: +₹ {a.increase} (+{a.pct}%) vs last month </li>
                  ))}
                </ul>
              </div>
            )}

            {insights.predictions.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h4>Predicted Upcoming Expenses</h4>
                <ul>
                  {insights.predictions.map((p, idx) => (
                    <li key={idx}> {p.title}: ~₹ {p.predicted_amount} next month </li>
                  ))}
                </ul>
              </div>
            )}

            {insights.tips.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h4>Personalized Tips</h4>
                <ul>
                  {insights.tips.map((t, idx) => (
                    <li key={idx}>{t.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Comparison */}
        <div style={{ marginTop: 24 }}>
          <h3>Comparison</h3>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label><input type="checkbox" checked={compare.enabled} onChange={(e)=>setCompare({ ...compare, enabled: e.target.checked })} /> Enable</label>
            {compare.enabled && (
              <>
                <input type={mode === 'monthly' ? 'month' : 'number'} placeholder={mode==='monthly'?'YYYY-MM':'YYYY'} value={compare.a} onChange={(e)=>setCompare({ ...compare, a: e.target.value })} />
                <span style={{ opacity: 0.7 }}>vs</span>
                <input type={mode === 'monthly' ? 'month' : 'number'} placeholder={mode==='monthly'?'YYYY-MM':'YYYY'} value={compare.b} onChange={(e)=>setCompare({ ...compare, b: e.target.value })} />
              </>
            )}
          </div>
          {compare.enabled && compareResult && (
            <div style={{ marginTop: 8, display: 'flex', gap: 16 }}>
              <div>Period A: Paid ₹ {compareResult.a.paid} / Received ₹ {compareResult.a.received}</div>
              <div>Period B: Paid ₹ {compareResult.b.paid} / Received ₹ {compareResult.b.received}</div>
            </div>
          )}
        </div>

        {/* Category Heatmap */}
        <div style={{ marginTop: 24 }}>
          <h3>Category Heatmap (Paid)</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Month</th>
                  {heatmap.cats.map((c) => (
                    <th key={c} style={{ textAlign: 'right', padding: 8, borderBottom: '1px solid #eee' }}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmap.months.map((m) => (
                  <tr key={m}>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5' }}>{m}</td>
                    {heatmap.cats.map((c) => {
                      const val = (heatmap.values[m] && heatmap.values[m][c]) || 0;
                      const intensity = heatmap.max ? Math.min(1, val / heatmap.max) : 0;
                      const bg = `rgba(244,67,54,${0.08 + intensity*0.5})`;
                      return (
                        <td key={c} style={{ padding: 8, textAlign: 'right', borderBottom: '1px solid #f5f5f5', background: bg }}>₹ {val}</td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Smart Search */}
        <div style={{ marginTop: 24 }}>
          <h3>Smart Search</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input placeholder="Keyword" value={search.q} onChange={(e)=>setSearch({ ...search, q: e.target.value })} />
            <select value={search.category} onChange={(e)=>setSearch({ ...search, category: e.target.value })}>
              <option value="">All categories</option>
              {['Food','Travel','Stationery','Bills','Shopping','Entertainment','Other'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input type="date" value={search.from} onChange={(e)=>setSearch({ ...search, from: e.target.value })} />
            <input type="date" value={search.to} onChange={(e)=>setSearch({ ...search, to: e.target.value })} />
          </div>
          <div style={{ overflowX: 'auto', marginTop: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Date</th>
                  <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Title</th>
                  <th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid #eee' }}>Category</th>
                  <th style={{ textAlign: 'right', padding: 8, borderBottom: '1px solid #eee' }}>Type</th>
                  <th style={{ textAlign: 'right', padding: 8, borderBottom: '1px solid #eee' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5' }}>{new Date(e.date).toISOString().slice(0,10)}</td>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5' }}>{e.title}</td>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5' }}>{e.category}</td>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5', textAlign: 'right' }}>{e.type}</td>
                    <td style={{ padding: 8, borderBottom: '1px solid #f5f5f5', textAlign: 'right' }}>₹ {e.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category limits editor */}
        <div style={{ marginTop: 24 }}>
          <h3>Category Limits</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
            {["Food","Travel","Stationery","Bills","Shopping","Entertainment"].map((cat) => (
              <div key={cat} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 12, color: "#666" }}>{cat}</div>
                <input
                  type="number"
                  value={limits[cat] || ""}
                  onChange={(e) => setLimits({ ...limits, [cat]: Number(e.target.value) })}
                  placeholder="₹ limit"
                  style={{ width: "100%" }}
                />
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            <button onClick={async () => {
              try { await setCategoryLimits(limits); alert("Category limits saved"); } catch {}
            }}>Save Limits</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
