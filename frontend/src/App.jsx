
import { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";
import "./App.css";

const API = "https://moneymate-backend-wew6.onrender.com/api/transactions";
const COLORS = ["#7667f5", "#f59e0b", "#10b981", "#ef4444", "#06b6d4", "#a78bfa"];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [editingId, setEditingId] = useState(null);

  const loadTransactions = async () => {
    try {
      const res = await axios.get(API);
      setTransactions(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.log(error);
      alert("Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    axios.get(API)
      .then(res => setTransactions(Array.isArray(res.data) ? res.data : []))
      .catch(error => {
        console.log(error);
        alert("Backend connection failed!");
      })
      .finally(() => setLoading(false));
  }, []);

  const money = value =>
    "₹" + Number(value || 0).toLocaleString("en-IN");

  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expense = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = income - expense;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTransactions = transactions.filter(item => {
    const rawDate = item.createdAt || item.date;
    if (!rawDate) return false;
    const date = new Date(rawDate);
    return !isNaN(date.getTime()) &&
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear;
  });

  const monthlyIncome = monthlyTransactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const monthlyExpense = monthlyTransactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const savingsRate = monthlyIncome > 0
    ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
    : 0;

  const categoryData = Object.values(
    transactions
      .filter(item => item.type === "expense")
      .reduce((result, item) => {
        const name = item.category || "Other";
        if (!result[name]) result[name] = { name, value: 0 };
        result[name].value += Number(item.amount);
        return result;
      }, {})
  );

  const chartData = [
    { name: "Income", amount: income },
    { name: "Expense", amount: expense }
  ];

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setEditingId(null);
  };

  const addTransaction = async (e) => {
    e.preventDefault();

    if (!title.trim() || Number(amount) <= 0) {
      alert("Please enter valid details");
      return;
    }

    const transactionData = {
      title: title.trim(),
      amount: Number(amount),
      type,
      category
    };

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, transactionData);
        alert("Transaction updated successfully!");
      } else {
        await axios.post(API, transactionData);
        alert("Transaction added successfully!");
      }

      resetForm();
      await loadTransactions();
    } catch (error) {
      console.log(error);
      alert(editingId ? "Unable to update transaction" : "Unable to add transaction");
    }
  };

  const editTransaction = (item) => {
    setEditingId(item._id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setType(item.type);
    setCategory(item.category || "Other");
    setActiveTab("Dashboard");

    setTimeout(() => {
      document.getElementById("add-form")?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 100);
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      await loadTransactions();
    } catch (error) {
      console.log(error);
      alert("Unable to delete transaction");
    }
  };

  const transactionList = (items) => {
    if (loading) return <p className="empty">Loading transactions...</p>;

    if (items.length === 0) {
      return <p className="empty">No transactions available</p>;
    }

    return items.map(item => (
      <div className="transaction" key={item._id}>
        <div>
          <h3>{item.title}</h3>
          <p>{item.category} • {item.type}</p>
        </div>

        <div className="transaction-right">
          <strong className={item.type}>
            {item.type === "income" ? "+" : "-"}
            {money(item.amount)}
          </strong>

          <button
            className="edit"
            onClick={() => editTransaction(item)}
          >
            Edit
          </button>

          <button
            className="delete"
            onClick={() => deleteTransaction(item._id)}
          >
            Delete
          </button>
        </div>
      </div>
    ));
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>MoneyMate</h1>
          <p>Manage your money smartly</p>
        </div>
        <span className="logo">₹</span>
      </header>

      <main className="container">
        <div className="navigation">
          {["Dashboard", "Transactions", "Analytics"].map(tab => (
            <button
              key={tab}
              className={activeTab === tab ? "nav-active" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Dashboard" && (
          <>
            <div className="page-heading">
              <div>
                <h2>Dashboard</h2>
                <p>Welcome back! Here's your financial overview.</p>
              </div>
              <span className="month-label">
                {new Date().toLocaleString("en-IN", {
                  month: "long",
                  year: "numeric"
                })}
              </span>
            </div>

            <section className="stats">
              <div className="stat balance">
                <p>Total Balance</p>
                <h2>{money(balance)}</h2>
              </div>
              <div className="stat income">
                <p>Total Income</p>
                <h2>{money(income)}</h2>
              </div>
              <div className="stat expense">
                <p>Total Expense</p>
                <h2>{money(expense)}</h2>
              </div>
            </section>

            <section className="monthly-overview">
              <div className="overview-card">
                <p>This Month's Income</p>
                <h2>{money(monthlyIncome)}</h2>
                <span className="positive">Income received</span>
              </div>
              <div className="overview-card">
                <p>This Month's Expense</p>
                <h2>{money(monthlyExpense)}</h2>
                <span className="negative">Money spent</span>
              </div>
              <div className="overview-card">
                <p>Savings Rate</p>
                <h2>{savingsRate}%</h2>
                <span className="positive">Monthly savings ratio</span>
              </div>
            </section>

            <section className="quick-actions">
              <h2>Quick Actions</h2>
              <div className="quick-buttons">
                <button
                  className="quick-income"
                  onClick={() => {
                    setType("income");
                    setCategory("Salary");
                    document.getElementById("add-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  + Add Income
                </button>
                <button
                  className="quick-expense"
                  onClick={() => {
                    setType("expense");
                    setCategory("Food");
                    document.getElementById("add-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  + Add Expense
                </button>
              </div>
            </section>

            <section className="content">
              <div className="card" id="add-form">
                <h2>{editingId ? "Edit Transaction" : "Add Transaction"}</h2>

                <form onSubmit={addTransaction}>
                  <label>Transaction Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Monthly Salary"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                  />

                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="Enter amount"
                    min="1"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                  />

                  <label>Transaction Type</label>
                  <select value={type} onChange={e => setType(e.target.value)}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>

                  <label>Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Shopping</option>
                    <option>Education</option>
                    <option>Salary</option>
                    <option>Other</option>
                  </select>

                  <button type="submit">
                    {editingId ? "Update Transaction" : "+ Save Transaction"}
                  </button>

                  {editingId && (
                    <button type="button" className="cancel-edit" onClick={resetForm}>
                      Cancel Edit
                    </button>
                  )}
                </form>
              </div>

              <div className="card transactions">
                <div className="section-heading">
                  <h2>Recent Activity</h2>
                  <button onClick={() => setActiveTab("Transactions")}>
                    View All
                  </button>
                </div>
                {transactionList(transactions.slice(0, 5))}
              </div>
            </section>
          </>
        )}

        {activeTab === "Transactions" && (
          <section className="card transactions">
            <h2>All Transactions</h2>
            {transactionList(transactions)}
          </section>
        )}

        {activeTab === "Analytics" && (
          <>
            <h2>Financial Analytics</h2>
            <section className="stats">
              <div className="stat income">
                <p>Total Income</p>
                <h2>{money(income)}</h2>
              </div>
              <div className="stat expense">
                <p>Total Expense</p>
                <h2>{money(expense)}</h2>
              </div>
              <div className="stat balance">
                <p>Total Savings</p>
                <h2>{money(balance)}</h2>
              </div>
            </section>

            <section className="content">
              <div className="card">
                <h2>Income vs Expense</h2>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#38425e" />
                      <XAxis dataKey="name" stroke="#a5aec7" />
                      <YAxis stroke="#a5aec7" />
                      <Tooltip formatter={value => money(value)} />
                      <Legend />
                      <Bar dataKey="amount" name="Amount" fill="#7667f5" radius={[7, 7, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <h2>Category-wise Expenses</h2>
                {categoryData.length === 0 ? (
                  <p className="empty">No expense data available</p>
                ) : (
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label
                        >
                          {categoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={value => money(value)} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
