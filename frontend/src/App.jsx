
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Target,
  LogOut,
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CalendarDays,
  Download,
  Menu,
  Bell,
  RefreshCw,
  Eye,
  EyeOff,
  ShieldCheck,
  CircleAlert,
  CheckCircle2,
  Filter,
  PiggyBank
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Education",
  "Salary",
  "Health",
  "Bills",
  "Entertainment",
  "Rent",
  "Investment",
  "Business",
  "Other"
];

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#f97316",
  "#6366f1",
  "#14b8a6",
  "#e879f9",
  "#84cc16",
  "#f43f5e",
  "#64748b"
];

const today = () => new Date().toISOString().slice(0, 10);
const currentMonth = () => new Date().toISOString().slice(0, 7);

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("mm_token") || ""
  );
  const [activePage, setActivePage] = useState("dashboard");

  const [email, setEmail] = useState(
    localStorage.getItem("mm_email") || ""
  );

  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [budgetInfo, setBudgetInfo] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [transactionForm, setTransactionForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: today(),
    notes: ""
  });

  const [budgetAmount, setBudgetAmount] = useState("");

  const api = useMemo(
    () =>
      axios.create({
        baseURL: API_URL,
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {}
      }),
    [token]
  );

  const notify = (message, type = "success") => {
    setNotice({ message, type });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const logout = () => {
    localStorage.removeItem("mm_token");
    localStorage.removeItem("mm_email");
    setToken("");
    setEmail("");
    setTransactions([]);
    setBudgets([]);
    setBudgetInfo(null);
    setActiveTab("dashboard");
    setNotice(null);
  };

  const handleAuth = async (event) => {
    event.preventDefault();

    if (!authEmail.trim() || !authPassword) {
      notify("Please enter your email and password.", "error");
      return;
    }

    if (authMode === "register") {
      if (authPassword.length < 6) {
        notify("Password must be at least 6 characters.", "error");
        return;
      }

      if (authPassword !== confirmPassword) {
        notify("Passwords do not match.", "error");
        return;
      }
    }

    setAuthLoading(true);

    try {
      const endpoint =
        authMode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";

      const payload =
        authMode === "register"
          ? {
              email: authEmail.trim(),
              password: authPassword,
              confirmPassword
            }
          : {
              email: authEmail.trim(),
              password: authPassword
            };

      const response = await axios.post(
        `${API_URL}${endpoint}`,
        payload
      );

      const newToken = response.data.token;
      const userEmail = response.data.user.email;

      localStorage.setItem("mm_token", newToken);
      localStorage.setItem("mm_email", userEmail);

      setToken(newToken);
      setEmail(userEmail);
      setAuthPassword("");
      setConfirmPassword("");
      setAuthEmail("");
      notify(
        authMode === "register"
          ? "Account created successfully!"
          : "Welcome back!"
      );
    } catch (error) {
      notify(
        getErrorMessage(error, "Authentication failed."),
        "error"
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const loadTransactions = async () => {
    const response = await api.get("/api/transactions");
    const rows = response.data.transactions;

    setTransactions(Array.isArray(rows) ? rows : []);
  };

  const loadBudget = async () => {
    const response = await api.get(
      `/api/budget/${selectedMonth}`
    );

    setBudgetInfo(response.data);
    setBudgetAmount(
      response.data.budget?.amount
        ? String(response.data.budget.amount)
        : ""
    );
  };

  const loadBudgetHistory = async () => {
    const response = await api.get("/api/budget");
    const rows = response.data.budgets;

    setBudgets(Array.isArray(rows) ? rows : []);
  };

  const loadData = async () => {
    if (!token) return;

    setLoading(true);

    try {
      await Promise.all([
        loadTransactions(),
        loadBudget(),
        loadBudgetHistory()
      ]);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        return;
      }

      notify(
        getErrorMessage(error, "Unable to load your data."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

 
useEffect(() => {
  if (!token) return;

  let cancelled = false;

  Promise.all([
    api.get("/api/transactions"),
    api.get(`/api/budget/${selectedMonth}`),
    api.get("/api/budget")
  ])
    .then(([transactionResponse, budgetResponse, historyResponse]) => {
      if (cancelled) return;

      setTransactions(
        Array.isArray(transactionResponse.data.transactions)
          ? transactionResponse.data.transactions
          : []
      );

      setBudgetInfo(budgetResponse.data);

      setBudgetAmount(
        budgetResponse.data.budget?.amount
          ? String(budgetResponse.data.budget.amount)
          : ""
      );

      setBudgets(
        Array.isArray(historyResponse.data.budgets)
          ? historyResponse.data.budgets
          : []
      );
    })
    .catch((error) => {
      if (cancelled) return;

      if (error.response?.status === 401) {
        localStorage.removeItem("mm_token");
        localStorage.removeItem("mm_email");

        setToken("");
        setEmail("");
        setTransactions([]);
        setBudgets([]);
        setBudgetInfo(null);
        return;
      }

      setNotice({
        message:
          error.response?.data?.message ||
          "Unable to load your financial data.",
        type: "error"
      });
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, [api, selectedMonth, token]);


  const monthTransactions = useMemo(
    () =>
      transactions.filter(
        (item) =>
          item.date &&
          String(item.date).slice(0, 7) === selectedMonth
      ),
    [transactions, selectedMonth]
  );

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0),
    [transactions]
  );

  const totalExpenses = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0),
    [transactions]
  );

  const balance = totalIncome - totalExpenses;

  const monthlyIncome = monthTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const monthlyExpenses = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const monthlySavings = monthlyIncome - monthlyExpenses;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesSearch = item.title
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesType =
        typeFilter === "all" || item.type === typeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        item.category === categoryFilter;

      const itemDate = item.date
        ? new Date(item.date).toISOString().slice(0, 10)
        : "";

      const matchesStart =
        !startDate || itemDate >= startDate;

      const matchesEnd =
        !endDate || itemDate <= endDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    startDate,
    endDate
  ]);

  const categoryData = useMemo(() => {
    const totals = {};

    monthTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        const category = item.category || "Other";
        totals[category] =
          (totals[category] || 0) + Number(item.amount);
      });

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value
    }));
  }, [monthTransactions]);

  const monthlyChartData = useMemo(() => {
    const data = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const month = date.toISOString().slice(0, 7);

      const monthItems = transactions.filter(
        (item) =>
          item.date &&
          String(item.date).slice(0, 7) === month
      );

      const income = monthItems
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

      const expense = monthItems
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

      data.push({
        month: date.toLocaleDateString("en-IN", {
          month: "short"
        }),
        income,
        expense
      });
    }

    return data;
  }, [transactions]);

  const saveTransaction = async (event) => {
    event.preventDefault();

    const amount = Number(transactionForm.amount);

    if (
      !transactionForm.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      notify("Enter a valid title and amount.", "error");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...transactionForm,
        title: transactionForm.title.trim(),
        amount
      };

      if (editingId) {
        await api.put(
          `/api/transactions/${editingId}`,
          payload
        );
        notify("Transaction updated successfully.");
      } else {
        await api.post("/api/transactions", payload);
        notify("Transaction added successfully.");
      }

      resetTransactionForm();
      setActiveTab("transactions");
      setActivePage("dashboard");
      await loadTransactions();
    } catch (error) {
      notify(
        getErrorMessage(error, "Unable to save transaction."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const resetTransactionForm = () => {
    setTransactionForm({
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
      date: today(),
      notes: ""
    });

    setEditingId(null);
  };

  const editTransaction = (item) => {
    setTransactionForm({
      title: item.title || "",
      amount: String(item.amount || ""),
      type: item.type || "expense",
      category: item.category || "Other",
      date: item.date
        ? new Date(item.date).toISOString().slice(0, 10)
        : today(),
      notes: item.notes || ""
    });

    setEditingId(item._id);
    setActiveTab("transactions");
    setActivePage("add-transaction");
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm("Delete this transaction permanently?")) {
      return;
    }

    try {
      await api.delete(`/api/transactions/${id}`);
      notify("Transaction deleted.");
      await loadTransactions();
    } catch (error) {
      notify(
        getErrorMessage(error, "Unable to delete transaction."),
        "error"
      );
    }
  };

  const saveBudget = async (event) => {
    event.preventDefault();

    const amount = Number(budgetAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      notify("Enter a valid monthly budget.", "error");
      return;
    }

    setSaving(true);

    try {
      await api.post("/api/budget", {
        month: selectedMonth,
        amount
      });

      await Promise.all([
        loadBudget(),
        loadBudgetHistory()
      ]);

      notify("Monthly budget saved successfully.");
    } catch (error) {
      notify(
        getErrorMessage(error, "Unable to save budget."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    if (filteredTransactions.length === 0) {
      notify("No transactions available to export.", "error");
      return;
    }

    const headers = [
      "Title",
      "Amount",
      "Type",
      "Category",
      "Date",
      "Notes"
    ];

    const rows = filteredTransactions.map((item) => [
      item.title,
      item.amount,
      item.type,
      item.category,
      formatDate(item.date),
      item.notes || ""
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "MoneyMate-Transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
    notify("CSV exported successfully.");
  };

  const budgetLimit = Number(budgetInfo?.limit || 0);
  const budgetSpent = Number(budgetInfo?.spent || 0);
  const budgetPercentage = Number(
    budgetInfo?.percentage || 0
  );

  const budgetStatus =
    budgetLimit > 0 && budgetSpent > budgetLimit
      ? "exceeded"
      : budgetPercentage >= 80
        ? "warning"
        : "normal";

  const monthLabel = new Date(
    `${selectedMonth}-01T00:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });

  const changeTab = (tab) => {
    setActiveTab(tab);
    setActivePage("dashboard");
    setMobileMenu(false);
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />

        <div className="auth-card">
          <div className="brand-mark auth-brand-mark">
            <Wallet size={25} />
          </div>

          <div className="auth-heading">
            <span className="eyebrow">PERSONAL FINANCE MANAGER</span>
            <h1>MoneyMate</h1>
            <p>
              Take control of your money.
              <br />
              Build better financial habits.
            </p>
          </div>

          <div className="auth-tabs">
            <button
              className={authMode === "login" ? "active" : ""}
              onClick={() => setAuthMode("login")}
              type="button"
            >
              Login
            </button>

            <button
              className={authMode === "register" ? "active" : ""}
              onClick={() => setAuthMode("register")}
              type="button"
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleAuth}>
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                required
                minLength={6}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {authMode === "register" && (
              <>
                <label>Confirm password</label>
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  required
                  minLength={6}
                />
              </>
            )}

            <button
              className="primary-button auth-submit"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                  ? "Login to MoneyMate"
                  : "Create my account"}
            </button>
          </form>

          <div className="auth-security">
            <ShieldCheck size={17} />
            <span>Your financial data is private and protected.</span>
          </div>

          {notice && (
            <div className={`toast ${notice.type}`}>
              {notice.message}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Wallet size={23} />
          </div>
          <div>
            <h2>MoneyMate</h2>
            <span>PERSONAL FINANCE</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={activeTab === "dashboard" ? "active" : ""}
            onClick={() => changeTab("dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={activeTab === "transactions" ? "active" : ""}
            onClick={() => changeTab("transactions")}
          >
            <ArrowLeftRight size={19} />
            <span>Transactions</span>
          </button>

          <button
            className={activeTab === "analytics" ? "active" : ""}
            onClick={() => changeTab("analytics")}
          >
            <ChartNoAxesCombined size={19} />
            <span>Analytics</span>
          </button>

          <button
            className={activeTab === "budget" ? "active" : ""}
            onClick={() => changeTab("budget")}
          >
            <Target size={19} />
            <span>Budget planner</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {email.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <strong>My Account</strong>
              <span>{email}</span>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="topbar-greeting">WELCOME BACK</span>
              <h2>
                {activePage === "add-transaction"
                  ? (editingId ? "Edit Transaction" : "Add Transaction")
                  : activeTab === "dashboard"
                  ? "Your Dashboard"
                  : activeTab === "transactions"
                    ? "Transactions"
                    : activeTab === "analytics"
                      ? "Financial Analytics"
                      : "Budget Planner"}
              </h2>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="topbar-date">
              <CalendarDays size={16} />
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
              })}
            </div>

            <button
              className="icon-button"
              onClick={loadData}
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>

            <div className="topbar-avatar">
              {email.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          {loading && (
            <div className="loading-strip">
              <RefreshCw size={16} className="spin" />
              Loading your financial data...
            </div>
          )}

          {activePage !== "add-transaction" && activeTab === "dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow">OVERVIEW</span>
                  <h1>Financial overview</h1>
                  <p>Here is what's happening with your money.</p>
                </div>

                <div className="welcome-actions">
                  <button
                    className="secondary-button"
                    onClick={() => changeTab("transactions")}
                  >
                    View transactions
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => {
                      resetTransactionForm();
                      setActiveTab("dashboard");
                      setActivePage("add-transaction");
                    }}
                  >
                    <Plus size={18} /> Add transaction
                  </button>
                </div>
              </section>

              <section className="summary-grid">
                <div className="summary-card balance-card">
                  <div className="summary-top">
                    <span>Total balance</span>
                    <div className="summary-icon purple">
                      <Wallet size={20} />
                    </div>
                  </div>
                  <h2>{currency(balance)}</h2>
                  <span className="summary-foot">
                    Your overall income minus expenses
                  </span>
                </div>

                <div className="summary-card">
                  <div className="summary-top">
                    <span>Total income</span>
                    <div className="summary-icon green">
                      <TrendingUp size={20} />
                    </div>
                  </div>
                  <h2>{currency(totalIncome)}</h2>
                  <span className="summary-foot">
                    All recorded income
                  </span>
                </div>

                <div className="summary-card">
                  <div className="summary-top">
                    <span>Total expenses</span>
                    <div className="summary-icon red">
                      <TrendingDown size={20} />
                    </div>
                  </div>
                  <h2>{currency(totalExpenses)}</h2>
                  <span className="summary-foot">
                    All recorded expenses
                  </span>
                </div>

                <div className="summary-card">
                  <div className="summary-top">
                    <span>This month's savings</span>
                    <div className="summary-icon blue">
                      <PiggyBank size={20} />
                    </div>
                  </div>
                  <h2>{currency(monthlySavings)}</h2>
                  <span className="summary-foot">
                    Income minus expenses this month
                  </span>
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Income vs expenses</h3>
                      <p>Your financial activity over six months</p>
                    </div>
                    <ChartNoAxesCombined size={20} />
                  </div>

                  <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyChartData}>
                        <defs>
                          <linearGradient
                            id="incomeGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#10b981"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#10b981"
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="expenseGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#f97316"
                              stopOpacity={0.3}
                            />
                            <stop
                              offset="95%"
                              stopColor="#f97316"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#29334a"
                          vertical={false}
                        />
                        <XAxis dataKey="month" stroke="#8792a8" />
                        <YAxis
                          stroke="#8792a8"
                          tickFormatter={(value) =>
                            `₹${value >= 1000
                              ? `${(value / 1000).toFixed(0)}k`
                              : value}`
                          }
                        />
                        <Tooltip
                          formatter={(value) => currency(value)}
                          contentStyle={{
                            background: "#171f32",
                            border: "1px solid #303b54",
                            borderRadius: 10
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="income"
                          name="Income"
                          stroke="#10b981"
                          fill="url(#incomeGradient)"
                          strokeWidth={2.5}
                        />
                        <Area
                          type="monotone"
                          dataKey="expense"
                          name="Expenses"
                          stroke="#f97316"
                          fill="url(#expenseGradient)"
                          strokeWidth={2.5}
                        />
                        <Legend />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel budget-overview">
                  <div className="panel-heading">
                    <div>
                      <h3>Monthly budget</h3>
                      <p>{monthLabel}</p>
                    </div>
                    <Target size={20} />
                  </div>

                  <div className="budget-number">
                    <strong>{currency(budgetSpent)}</strong>
                    <span>
                      of {currency(budgetLimit)}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${budgetStatus}`}
                      style={{
                        width: `${Math.min(budgetPercentage, 100)}%`
                      }}
                    />
                  </div>

                  <div className="budget-progress-label">
                    <span>{budgetPercentage.toFixed(1)}% used</span>
                    <span>
                      {currency(
                        Math.max(budgetLimit - budgetSpent, 0)
                      )}{" "}
                      left
                    </span>
                  </div>

                  {budgetStatus === "exceeded" ? (
                    <div className="budget-alert danger">
                      <CircleAlert size={17} />
                      Your monthly budget has been exceeded.
                    </div>
                  ) : budgetStatus === "warning" ? (
                    <div className="budget-alert warning">
                      <Bell size={17} />
                      You have used at least 80% of your budget.
                    </div>
                  ) : (
                    <div className="budget-alert safe">
                      <CheckCircle2 size={17} />
                      You are within your budget.
                    </div>
                  )}

                  <button
                    className="secondary-button full-button"
                    onClick={() => changeTab("budget")}
                  >
                    Manage budget
                  </button>
                </div>
              </section>

              <section className="dashboard-grid lower-grid">
                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Expense categories</h3>
                      <p>Where your money goes this month</p>
                    </div>
                  </div>

                  {categoryData.length > 0 ? (
                    <div className="category-chart">
                      <div className="chart-area">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={55}
                              outerRadius={90}
                              paddingAngle={3}
                            >
                              {categoryData.map((entry, index) => (
                                <Cell
                                  key={entry.name}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) => currency(value)}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="category-legend">
                        {categoryData.map((item, index) => (
                          <div
                            className="category-legend-item"
                            key={item.name}
                          >
                            <span
                              className="legend-dot"
                              style={{
                                background:
                                  COLORS[index % COLORS.length]
                              }}
                            />
                            <span>{item.name}</span>
                            <strong>{currency(item.value)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="empty-state">
                      No expense data for this month yet.
                    </div>
                  )}
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent transactions</h3>
                      <p>Your latest money activity</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => changeTab("transactions")}
                    >
                      View all
                    </button>
                  </div>

                  <TransactionList
                    items={transactions.slice(0, 5)}
                    onEdit={editTransaction}
                    onDelete={deleteTransaction}
                  />
                </div>
              </section>
            </>
          )}

          {activePage !== "add-transaction" && activeTab === "transactions" && (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow">MONEY ACTIVITY</span>
                  <h1>Manage transactions</h1>
                  <p>Track, search, edit and organize your records.</p>
                </div>

                <div className="welcome-actions">
                  <button
                    className="secondary-button"
                    onClick={exportCSV}
                  >
                    <Download size={17} /> Export CSV
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => {
                      resetTransactionForm();
                      setActivePage("add-transaction");
                    }}
                  >
                    <Plus size={18} /> Add transaction
                  </button>
                </div>
              </section>

              <section className="panel filters-panel">
                <div className="search-box">
                  <Search size={18} />
                  <input
                    placeholder="Search transactions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filter-control">
                  <Filter size={16} />
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="all">All types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expenses</option>
                  </select>
                </div>

                <div className="filter-control">
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value)
                    }
                  >
                    <option value="all">All categories</option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  className="date-filter"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  aria-label="Start date"
                />

                <input
                  className="date-filter"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  aria-label="End date"
                />

                <button
                  className="clear-filters"
                  onClick={() => {
                    setSearch("");
                    setTypeFilter("all");
                    setCategoryFilter("all");
                    setStartDate("");
                    setEndDate("");
                  }}
                >
                  Clear
                </button>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div>
                    <h3>All transactions</h3>
                    <p>{filteredTransactions.length} records found</p>
                  </div>
                </div>

                <TransactionList
                  items={filteredTransactions}
                  onEdit={editTransaction}
                  onDelete={deleteTransaction}
                  showNotes
                />
              </section>
            </>
          )}

          {activePage !== "add-transaction" && activeTab === "analytics" && (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow">INSIGHTS & REPORTS</span>
                  <h1>Financial analytics</h1>
                  <p>Understand your income, spending and savings.</p>
                </div>

                <div className="month-picker">
                  <CalendarDays size={17} />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) =>
                      setSelectedMonth(e.target.value)
                    }
                  />
                </div>
              </section>

              <section className="summary-grid analytics-summary">
                <SummaryCard
                  title="Monthly income"
                  value={currency(monthlyIncome)}
                  icon={<TrendingUp size={20} />}
                  tone="green"
                />
                <SummaryCard
                  title="Monthly expenses"
                  value={currency(monthlyExpenses)}
                  icon={<TrendingDown size={20} />}
                  tone="red"
                />
                <SummaryCard
                  title="Monthly savings"
                  value={currency(monthlySavings)}
                  icon={<PiggyBank size={20} />}
                  tone="blue"
                />
                <SummaryCard
                  title="Transactions"
                  value={monthTransactions.length}
                  icon={<ArrowLeftRight size={20} />}
                  tone="purple"
                />
              </section>

              <section className="dashboard-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Monthly income and expenses</h3>
                      <p>Six-month comparison</p>
                    </div>
                  </div>

                  <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#29334a"
                          vertical={false}
                        />
                        <XAxis dataKey="month" stroke="#8792a8" />
                        <YAxis stroke="#8792a8" />
                        <Tooltip
                          formatter={(value) => currency(value)}
                        />
                        <Legend />
                        <Bar
                          dataKey="income"
                          name="Income"
                          fill="#10b981"
                          radius={[5, 5, 0, 0]}
                        />
                        <Bar
                          dataKey="expense"
                          name="Expenses"
                          fill="#f97316"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Spending by category</h3>
                      <p>{monthLabel}</p>
                    </div>
                  </div>

                  {categoryData.length > 0 ? (
                    <div className="chart-area">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={55}
                            outerRadius={100}
                            paddingAngle={3}
                            label
                          >
                            {categoryData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => currency(value)}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="empty-state">
                      No expense data for this month.
                    </div>
                  )}
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Category breakdown</h3>
                    <p>Detailed expense totals</p>
                  </div>
                </div>

                {categoryData.length > 0 ? (
                  <div className="category-breakdown">
                    {categoryData
                      .slice()
                      .sort((a, b) => b.value - a.value)
                      .map((item, index) => {
                        const percentage =
                          monthlyExpenses > 0
                            ? (item.value / monthlyExpenses) * 100
                            : 0;

                        return (
                          <div
                            className="breakdown-row"
                            key={item.name}
                          >
                            <div className="breakdown-label">
                              <span
                                className="legend-dot"
                                style={{
                                  background:
                                    COLORS[index % COLORS.length]
                                }}
                              />
                              <strong>{item.name}</strong>
                              <span>{percentage.toFixed(1)}%</span>
                              <b>{currency(item.value)}</b>
                            </div>
                            <div className="progress-track">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${percentage}%`,
                                  background:
                                    COLORS[index % COLORS.length]
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="empty-state">
                    No category records available.
                  </div>
                )}
              </section>
            </>
          )}

          {activePage !== "add-transaction" && activeTab === "budget" && (
            <>
              <section className="welcome-row">
                <div>
                  <span className="eyebrow">PLAN YOUR SPENDING</span>
                  <h1>Monthly budget planner</h1>
                  <p>Set limits and keep your expenses under control.</p>
                </div>

                <div className="month-picker">
                  <CalendarDays size={17} />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) =>
                      setSelectedMonth(e.target.value)
                    }
                  />
                </div>
              </section>

              <section className="summary-grid">
                <SummaryCard
                  title="Monthly budget"
                  value={currency(budgetLimit)}
                  icon={<Wallet size={20} />}
                  tone="purple"
                />
                <SummaryCard
                  title="Amount spent"
                  value={currency(budgetSpent)}
                  icon={<TrendingDown size={20} />}
                  tone="red"
                />
                <SummaryCard
                  title="Remaining"
                  value={currency(
                    Math.max(budgetLimit - budgetSpent, 0)
                  )}
                  icon={<IndianRupee size={20} />}
                  tone="green"
                />
                <SummaryCard
                  title="Budget used"
                  value={`${budgetPercentage.toFixed(1)}%`}
                  icon={<Target size={20} />}
                  tone="blue"
                />
              </section>

              <section className="dashboard-grid budget-grid">
                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Set your monthly budget</h3>
                      <p>{monthLabel}</p>
                    </div>
                    <Target size={21} />
                  </div>

                  <form className="budget-form" onSubmit={saveBudget}>
                    <label>Budget amount (₹)</label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      placeholder="Enter your monthly limit"
                      value={budgetAmount}
                      onChange={(e) =>
                        setBudgetAmount(e.target.value)
                      }
                      required
                    />

                    <button
                      className="primary-button"
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save monthly budget"}
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Budget progress</h3>
                      <p>Track your monthly spending limit</p>
                    </div>
                    <PiggyBank size={21} />
                  </div>

                  <div className="budget-number">
                    <strong>{currency(budgetSpent)}</strong>
                    <span>spent of {currency(budgetLimit)}</span>
                  </div>

                  <div className="progress-track large-progress">
                    <div
                      className={`progress-fill ${budgetStatus}`}
                      style={{
                        width: `${Math.min(budgetPercentage, 100)}%`
                      }}
                    />
                  </div>

                  <div className="budget-progress-label">
                    <span>{budgetPercentage.toFixed(1)}% used</span>
                    <span>{currency(budgetInfo?.remaining || 0)} remaining</span>
                  </div>

                  {budgetStatus === "exceeded" ? (
                    <div className="budget-alert danger">
                      <CircleAlert size={18} />
                      Budget exceeded! Review your spending.
                    </div>
                  ) : budgetStatus === "warning" ? (
                    <div className="budget-alert warning">
                      <Bell size={18} />
                      Warning: You have used 80% or more.
                    </div>
                  ) : (
                    <div className="budget-alert safe">
                      <CheckCircle2 size={18} />
                      Your spending is within the set limit.
                    </div>
                  )}
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Budget history</h3>
                    <p>Your saved monthly budgets</p>
                  </div>
                </div>

                {budgets.length > 0 ? (
                  <div className="budget-history">
                    {budgets.map((item) => (
                      <div
                        className="budget-history-row"
                        key={item._id}
                      >
                        <div>
                          <strong>
                            {new Date(
                              `${item.month}-01T00:00:00`
                            ).toLocaleDateString("en-IN", {
                              month: "long",
                              year: "numeric"
                            })}
                          </strong>
                          <span>Monthly spending limit</span>
                        </div>
                        <b>{currency(item.amount)}</b>
                        <button
                          className="text-button"
                          onClick={() =>
                            setSelectedMonth(item.month)
                          }
                        >
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    No budget history available.
                  </div>
                )}
              </section>
            </>
          )}

          {activePage === "add-transaction" && (
            <section className="transaction-page">
              <div className="transaction-page-header">
                <div>
                  <span className="eyebrow">NEW RECORD</span>
                  <h1>{editingId ? "Edit Transaction" : "Add Transaction"}</h1>
                  <p>Enter your income or expense details.</p>
                </div>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    resetTransactionForm();
                    setActiveTab("transactions");
                    setActivePage("dashboard");
                  }}
                >
                  <X size={17} /> Cancel / Back
                </button>
              </div>

              <div className="panel transaction-page-card">
                <div className="panel-heading">
                  <div>
                    <h3>{editingId ? "Update transaction" : "Transaction details"}</h3>
                    <p>Fill in the details below to save your record.</p>
                  </div>
                </div>

                <form className="transaction-form" onSubmit={saveTransaction}>
                  <label>Transaction title</label>
                  <input
                    type="text"
                    placeholder="e.g. Grocery shopping"
                    value={transactionForm.title}
                    onChange={(e) => setTransactionForm({ ...transactionForm, title: e.target.value })}
                    maxLength={100}
                    required
                  />

                  <div className="form-two-columns">
                    <div>
                      <label>Amount (₹)</label>
                      <input
                        type="number"
                        placeholder="0.00"
                        min="0.01"
                        step="0.01"
                        value={transactionForm.amount}
                        onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label>Transaction type</label>
                      <select
                        value={transactionForm.type}
                        onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value })}
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-two-columns">
                    <div>
                      <label>Category</label>
                      <select
                        value={transactionForm.category}
                        onChange={(e) => setTransactionForm({ ...transactionForm, category: e.target.value })}
                      >
                        {CATEGORIES.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>Date</label>
                      <input
                        type="date"
                        value={transactionForm.date}
                        onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <label>Notes (optional)</label>
                  <textarea
                    placeholder="Add a short note..."
                    rows="4"
                    maxLength={500}
                    value={transactionForm.notes}
                    onChange={(e) => setTransactionForm({ ...transactionForm, notes: e.target.value })}
                  />

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        resetTransactionForm();
                        setActiveTab("transactions");
                        setActivePage("dashboard");
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="primary-button" disabled={saving}>
                      {saving ? "Saving..." : editingId ? "Update transaction" : "Save transaction"}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      </main>


      {notice && (
        <div className={`toast ${notice.type}`}>
          {notice.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <CircleAlert size={18} />
          )}
          {notice.message}
          <button
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, tone }) {
  return (
    <div className="summary-card">
      <div className="summary-top">
        <span>{title}</span>
        <div className={`summary-icon ${tone}`}>{icon}</div>
      </div>
      <h2>{value}</h2>
      <span className="summary-foot">Based on your records</span>
    </div>
  );
}

function TransactionList({
  items,
  onEdit,
  onDelete,
  showNotes = false
}) {
  if (!items || items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <ArrowLeftRight size={25} />
        </div>
        <strong>No transactions found</strong>
        <span>Your transactions will appear here.</span>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      {items.map((item) => (
        <div className="transaction-row" key={item._id}>
          <div
            className={`transaction-symbol ${
              item.type === "income" ? "income" : "expense"
            }`}
          >
            {item.type === "income" ? (
              <TrendingUp size={18} />
            ) : (
              <TrendingDown size={18} />
            )}
          </div>

          <div className="transaction-description">
            <strong>{item.title}</strong>
            <span>
              {item.category || "Other"} · {formatDate(item.date)}
            </span>
            {showNotes && item.notes && (
              <small>{item.notes}</small>
            )}
          </div>

          <div
            className={`transaction-amount ${
              item.type === "income" ? "positive" : "negative"
            }`}
          >
            {item.type === "income" ? "+" : "-"}
            {currency(item.amount)}
          </div>

          <div className="transaction-actions">
            <button
              onClick={() => onEdit(item)}
              title="Edit transaction"
              aria-label="Edit transaction"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={() => onDelete(item._id)}
              title="Delete transaction"
              aria-label="Delete transaction"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
