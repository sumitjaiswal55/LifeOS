
import { useEffect, useMemo, useState } from "react";
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank,
  Plus, Search, Trash2, ArrowUpRight, ArrowDownRight,
  Target, CalendarDays, Repeat, X
} from "lucide-react";

const KEY = "lifeos-finance";

const today = () => new Date().toISOString().slice(0, 10);

const initialData = {
  transactions: [],
  budgets: [],
  goals: [],
  recurring: [],
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const categories = [
  "Food", "Transport", "Shopping", "Education",
  "Health", "Entertainment", "Rent", "Bills", "Other",
];

const card =
  "bg-white dark:bg-[#302E2A] border border-[#E5DED4] dark:border-[#48443D] rounded-2xl p-5";

const input =
  "w-full bg-[#F5F1EB] dark:bg-[#393630] border border-[#E5DED4] dark:border-[#48443D] rounded-xl px-4 py-3 outline-none text-[#24221F] dark:text-[#F5F1EB]";

const button =
  "bg-[#A88D70] text-white rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-center gap-2";

export default function Finance() {
  const [data, setData] = useState(() => {
    try {
      return {
        ...initialData,
        ...JSON.parse(localStorage.getItem(KEY) || "{}"),
      };
    } catch {
      return initialData;
    }
  });

  const [tab, setTab] = useState("Overview");
  const [period, setPeriod] = useState("month");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showTransaction, setShowTransaction] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [showRecurring, setShowRecurring] = useState(false);

  const [transaction, setTransaction] = useState({
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: today(),
    note: "",
  });

  const [budget, setBudget] = useState({
    category: "Food",
    limit: "",
  });

  const [goal, setGoal] = useState({
    name: "",
    target: "",
    saved: "",
    deadline: "",
  });

  const [recurring, setRecurring] = useState({
    name: "",
    amount: "",
    category: "Bills",
    frequency: "Monthly",
    nextDate: today(),
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  // Date range
  const filteredByPeriod = useMemo(() => {
    const now = new Date();

    return data.transactions.filter((item) => {
      const date = new Date(item.date + "T00:00:00");

      if (period === "all") return true;

      if (period === "month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (period === "year") {
        return date.getFullYear() === now.getFullYear();
      }

      return item.date === today();
    });
  }, [data.transactions, period]);

  const income = filteredByPeriod
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = filteredByPeriod
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const net = income - expenses;
  const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

  const allIncome = data.transactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const allExpenses = data.transactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = allIncome - allExpenses;

  // Category breakdown
  const categoryBreakdown = categories
    .map((category) => ({
      name: category,
      amount: filteredByPeriod
        .filter((t) => t.type === "Expense" && t.category === category)
        .reduce((sum, t) => sum + Number(t.amount), 0),
    }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const maxCategory = Math.max(
    ...categoryBreakdown.map((item) => item.amount),
    1
  );

  // Monthly chart data
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = data.transactions.filter((t) => {
      const d = new Date(t.date + "T00:00:00");
      return d.getMonth() === month && d.getFullYear() === year;
    });

    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      income: monthTransactions
        .filter((t) => t.type === "Income")
        .reduce((sum, t) => sum + Number(t.amount), 0),
      expense: monthTransactions
        .filter((t) => t.type === "Expense")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    };
  });

  const maxMonthly = Math.max(
    ...monthlyData.flatMap((m) => [m.income, m.expense]),
    1
  );

  const addTransaction = (e) => {
    e.preventDefault();

    if (
      !transaction.title.trim() ||
      !transaction.amount ||
      Number(transaction.amount) <= 0
    ) return;

    setData((prev) => ({
      ...prev,
      transactions: [
        {
          ...transaction,
          id: crypto.randomUUID(),
          amount: Number(transaction.amount),
          createdAt: new Date().toISOString(),
        },
        ...prev.transactions,
      ],
    }));

    setTransaction({
      title: "",
      amount: "",
      type: "Expense",
      category: "Food",
      date: today(),
      note: "",
    });
    setShowTransaction(false);
  };

  const addBudget = (e) => {
    e.preventDefault();

    if (!budget.limit || Number(budget.limit) <= 0) return;

    setData((prev) => ({
      ...prev,
      budgets: [
        ...prev.budgets.filter((b) => b.category !== budget.category),
        {
          id: crypto.randomUUID(),
          category: budget.category,
          limit: Number(budget.limit),
        },
      ],
    }));

    setBudget({ category: "Food", limit: "" });
    setShowBudget(false);
  };

  const addGoal = (e) => {
    e.preventDefault();

    if (!goal.name.trim() || !goal.target || Number(goal.target) <= 0) return;

    setData((prev) => ({
      ...prev,
      goals: [
        ...prev.goals,
        {
          ...goal,
          id: crypto.randomUUID(),
          target: Number(goal.target),
          saved: Number(goal.saved) || 0,
        },
      ],
    }));

    setGoal({ name: "", target: "", saved: "", deadline: "" });
    setShowGoal(false);
  };

  const addRecurring = (e) => {
    e.preventDefault();

    if (!recurring.name.trim() || !recurring.amount || Number(recurring.amount) <= 0) return;

    setData((prev) => ({
      ...prev,
      recurring: [
        ...prev.recurring,
        {
          ...recurring,
          id: crypto.randomUUID(),
          amount: Number(recurring.amount),
        },
      ],
    }));

    setRecurring({
      name: "",
      amount: "",
      category: "Bills",
      frequency: "Monthly",
      nextDate: today(),
    });
    setShowRecurring(false);
  };

  const deleteItem = (key, id) => {
    setData((prev) => ({
      ...prev,
      [key]: prev[key].filter((item) => item.id !== id),
    }));
  };

  const updateGoalSaved = (id, value) => {
    if (value === "" || Number(value) < 0) return;

    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id
          ? { ...g, saved: Math.min(Number(value), g.target) }
          : g
      ),
    }));
  };

  const visibleTransactions = filteredByPeriod.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());

    return matchesSearch && (filter === "All" || t.type === filter);
  });

  const tabs = ["Overview", "Transactions", "Budgets", "Goals", "Recurring"];

  return (
    <div className="min-h-screen bg-[#F5F1EB] dark:bg-[#242321] p-6 lg:p-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-[#A88D70] font-medium">MONEY MANAGEMENT</p>
          <h1 className="text-3xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
            Finance
          </h1>
          <p className="text-sm text-[#8B8176] mt-2">
            Understand where your money goes.
          </p>
        </div>

        <button
          onClick={() => setShowTransaction(true)}
          className={button}
        >
          <Plus size={18} /> Add Transaction
        </button>
      </div>

      {/* Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`px-4 py-2.5 rounded-xl text-sm whitespace-nowrap ${
              tab === item
                ? "bg-[#A88D70] text-white"
                : "bg-white dark:bg-[#302E2A] text-[#8B8176] border border-[#E5DED4] dark:border-[#48443D]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "Overview" && (
        <>
          <div className="flex justify-end">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className={`${input} max-w-40`}
            >
              <option value="today">Today</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
              <option value="all">All time</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "Total Balance", value: money(balance), icon: Wallet },
              { label: "Income", value: money(income), icon: TrendingUp },
              { label: "Expenses", value: money(expenses), icon: TrendingDown },
              { label: "Savings Rate", value: `${savingsRate}%`, icon: PiggyBank },
            ].map((item) => (
              <div key={item.label} className={card}>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-[#8B8176]">{item.label}</p>
                  <item.icon size={20} className="text-[#A88D70]" />
                </div>
                <h2 className="text-2xl font-semibold mt-4 text-[#24221F] dark:text-[#F5F1EB]">
                  {item.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Cash flow */}
          <div className={card}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="font-semibold text-[#24221F] dark:text-[#F5F1EB]">
                  Cash Flow
                </h2>
                <p className="text-xs text-[#8B8176] mt-1">
                  Last 6 months
                </p>
              </div>
              <div className="flex gap-3 text-xs text-[#8B8176]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#A88D70]" /> Income
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#C9B8A5]" /> Expense
                </span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3 h-44">
              {monthlyData.map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1 h-36 w-full justify-center">
                    <div
                      title={`Income: ${money(m.income)}`}
                      className="w-3 sm:w-5 rounded-t-md bg-[#A88D70]"
                      style={{ height: `${Math.max((m.income / maxMonthly) * 100, m.income ? 3 : 0)}%` }}
                    />
                    <div
                      title={`Expense: ${money(m.expense)}`}
                      className="w-3 sm:w-5 rounded-t-md bg-[#C9B8A5]"
                      style={{ height: `${Math.max((m.expense / maxMonthly) * 100, m.expense ? 3 : 0)}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#8B8176]">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Category breakdown */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className={card}>
              <h2 className="font-semibold text-[#24221F] dark:text-[#F5F1EB]">
                Spending by Category
              </h2>

              <div className="space-y-5 mt-6">
                {categoryBreakdown.map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#24221F] dark:text-[#F5F1EB]">
                        {item.name}
                      </span>
                      <span className="text-[#8B8176]">{money(item.amount)}</span>
                    </div>
                    <div className="h-2 bg-[#EEE8DF] dark:bg-[#393630] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#A88D70] rounded-full"
                        style={{ width: `${(item.amount / maxCategory) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {categoryBreakdown.length === 0 && (
                  <p className="text-sm text-[#8B8176]">
                    Add expenses to see your spending breakdown.
                  </p>
                )}
              </div>
            </div>

            <div className={card}>
              <h2 className="font-semibold text-[#24221F] dark:text-[#F5F1EB]">
                Budget Snapshot
              </h2>

              <div className="space-y-5 mt-6">
                {data.budgets.slice(0, 5).map((b) => {
                  const spent = filteredByPeriod
                    .filter((t) => t.type === "Expense" && t.category === b.category)
                    .reduce((sum, t) => sum + Number(t.amount), 0);

                  const percent = Math.min((spent / b.limit) * 100, 100);

                  return (
                    <div key={b.id}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#24221F] dark:text-[#F5F1EB]">{b.category}</span>
                        <span className="text-[#8B8176]">{money(spent)} / {money(b.limit)}</span>
                      </div>
                      <div className="h-2 bg-[#EEE8DF] dark:bg-[#393630] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#A88D70] rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {data.budgets.length === 0 && (
                  <p className="text-sm text-[#8B8176]">
                    No budgets created yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Recent transactions */}
          <div className={card}>
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-[#24221F] dark:text-[#F5F1EB]">
                Recent Transactions
              </h2>
              <button
                onClick={() => setTab("Transactions")}
                className="text-sm text-[#A88D70]"
              >
                View all →
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {filteredByPeriod.slice(0, 5).map((t) => (
                <TransactionRow key={t.id} item={t} onDelete={() => deleteItem("transactions", t.id)} />
              ))}
              {filteredByPeriod.length === 0 && (
                <p className="text-sm text-[#8B8176] py-4">
                  No transactions in this period.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Transactions */}
      {tab === "Transactions" && (
        <section className={card}>
          <div className="flex flex-col sm:flex-row gap-3 justify-between mb-5">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3 top-3.5 text-[#8B8176]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transactions..."
                className={`${input} pl-10`}
              />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${input} sm:max-w-40`}>
              <option>All</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
          </div>

          <div className="space-y-3">
            {visibleTransactions.map((t) => (
              <TransactionRow key={t.id} item={t} onDelete={() => deleteItem("transactions", t.id)} />
            ))}
            {visibleTransactions.length === 0 && (
              <p className="text-sm text-[#8B8176] py-6 text-center">
                No matching transactions found.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Budgets */}
      {tab === "Budgets" && (
        <section className={card}>
          <div className="flex justify-between items-center gap-3">
            <div>
              <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
                Monthly Budgets
              </h2>
              <p className="text-xs text-[#8B8176] mt-1">
                Compare this month's expenses with your limits.
              </p>
            </div>
            <button onClick={() => setShowBudget(true)} className={button}>
              <Plus size={17} /> Add Budget
            </button>
          </div>

          <div className="space-y-5 mt-7">
            {data.budgets.map((b) => {
              const spent = data.transactions
                .filter((t) => {
                  const d = new Date(t.date + "T00:00:00");
                  const now = new Date();
                  return t.type === "Expense" &&
                    t.category === b.category &&
                    d.getMonth() === now.getMonth() &&
                    d.getFullYear() === now.getFullYear();
                })
                .reduce((sum, t) => sum + Number(t.amount), 0);

              const percent = Math.min((spent / b.limit) * 100, 100);

              return (
                <div key={b.id} className="border-b border-[#E5DED4] dark:border-[#48443D] pb-5">
                  <div className="flex justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-[#24221F] dark:text-[#F5F1EB]">{b.category}</h3>
                      <p className="text-xs text-[#8B8176] mt-1">
                        {money(spent)} spent of {money(b.limit)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-[#8B8176]">{Math.round(percent)}%</span>
                      <button onClick={() => deleteItem("budgets", b.id)}>
                        <Trash2 size={17} className="text-[#8B8176]" />
                      </button>
                    </div>
                  </div>
                  <div className="h-3 bg-[#EEE8DF] dark:bg-[#393630] rounded-full mt-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${percent >= 100 ? "bg-red-500" : "bg-[#A88D70]"}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  {spent > b.limit && (
                    <p className="text-xs text-red-500 mt-2">
                      Budget exceeded by {money(spent - b.limit)}
                    </p>
                  )}
                </div>
              );
            })}
            {data.budgets.length === 0 && (
              <p className="text-sm text-[#8B8176] py-6">
                Create category budgets to control your spending.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Savings goals */}
      {tab === "Goals" && (
        <section className={card}>
          <div className="flex justify-between items-center gap-3">
            <div>
              <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
                Savings Goals
              </h2>
              <p className="text-xs text-[#8B8176] mt-1">
                Give your savings a purpose.
              </p>
            </div>
            <button onClick={() => setShowGoal(true)} className={button}>
              <Plus size={17} /> New Goal
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {data.goals.map((g) => {
              const percent = Math.min((g.saved / g.target) * 100, 100);

              return (
                <div key={g.id} className="border border-[#E5DED4] dark:border-[#48443D] rounded-xl p-4">
                  <div className="flex justify-between">
                    <Target className="text-[#A88D70]" />
                    <button onClick={() => deleteItem("goals", g.id)}>
                      <Trash2 size={17} className="text-[#8B8176]" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-4">
                    {g.name}
                  </h3>
                  <p className="text-xs text-[#8B8176] mt-1">
                    Target: {money(g.target)}
                    {g.deadline && ` · By ${g.deadline}`}
                  </p>
                  <div className="flex justify-between text-sm mt-5 mb-2">
                    <span className="text-[#8B8176]">Saved: {money(g.saved)}</span>
                    <span className="text-[#A88D70]">{Math.round(percent)}%</span>
                  </div>
                  <div className="h-2 bg-[#EEE8DF] dark:bg-[#393630] rounded-full overflow-hidden">
                    <div className="h-full bg-[#A88D70]" style={{ width: `${percent}%` }} />
                  </div>
                  <label className="text-xs text-[#8B8176] block mt-4 mb-2">
                    Update saved amount
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={g.target}
                    value={g.saved}
                    onChange={(e) => updateGoalSaved(g.id, e.target.value)}
                    className={input}
                  />
                </div>
              );
            })}
          </div>

          {data.goals.length === 0 && (
            <p className="text-sm text-[#8B8176] py-6">
              Add a savings goal to start tracking progress.
            </p>
          )}
        </section>
      )}

      {/* Recurring */}
      {tab === "Recurring" && (
        <section className={card}>
          <div className="flex justify-between items-center gap-3">
            <div>
              <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
                Recurring Payments
              </h2>
              <p className="text-xs text-[#8B8176] mt-1">
                Keep track of regular bills and subscriptions.
              </p>
            </div>
            <button onClick={() => setShowRecurring(true)} className={button}>
              <Plus size={17} /> Add Payment
            </button>
          </div>

          <div className="space-y-3 mt-6">
            {data.recurring.map((r) => (
              <div key={r.id} className="flex items-center gap-3 border-b border-[#E5DED4] dark:border-[#48443D] pb-4">
                <div className="p-3 rounded-xl bg-[#EEE8DF] dark:bg-[#393630]">
                  <Repeat size={19} className="text-[#A88D70]" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-[#24221F] dark:text-[#F5F1EB]">
                    {r.name}
                  </h3>
                  <p className="text-xs text-[#8B8176]">
                    {r.category} · {r.frequency} · Next: {r.nextDate}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#24221F] dark:text-[#F5F1EB]">
                  {money(r.amount)}
                </span>
                <button onClick={() => deleteItem("recurring", r.id)}>
                  <Trash2 size={17} className="text-[#8B8176]" />
                </button>
              </div>
            ))}
            {data.recurring.length === 0 && (
              <p className="text-sm text-[#8B8176] py-6">
                No recurring payments added.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Transaction Modal */}
      {showTransaction && (
        <Modal title="New Transaction" onClose={() => setShowTransaction(false)}>
          <form onSubmit={addTransaction} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {["Expense", "Income"].map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setTransaction((p) => ({ ...p, type }))}
                  className={`rounded-xl py-3 text-sm ${transaction.type === type ? "bg-[#A88D70] text-white" : "bg-[#EEE8DF] dark:bg-[#393630] text-[#24221F] dark:text-[#F5F1EB]"}`}
                >
                  {type}
                </button>
              ))}
            </div>
            <input required className={input} placeholder="Transaction title" value={transaction.title} onChange={(e) => setTransaction((p) => ({ ...p, title: e.target.value }))} />
            <input required min="1" type="number" className={input} placeholder="Amount (₹)" value={transaction.amount} onChange={(e) => setTransaction((p) => ({ ...p, amount: e.target.value }))} />
            <select className={input} value={transaction.category} onChange={(e) => setTransaction((p) => ({ ...p, category: e.target.value }))}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input required type="date" className={input} value={transaction.date} onChange={(e) => setTransaction((p) => ({ ...p, date: e.target.value }))} />
            <textarea className={input} rows={2} placeholder="Optional note" value={transaction.note} onChange={(e) => setTransaction((p) => ({ ...p, note: e.target.value }))} />
            <button className={`${button} w-full`}>Save Transaction</button>
          </form>
        </Modal>
      )}

      {/* Budget Modal */}
      {showBudget && (
        <Modal title="Create Budget" onClose={() => setShowBudget(false)}>
          <form onSubmit={addBudget} className="space-y-3">
            <select className={input} value={budget.category} onChange={(e) => setBudget((p) => ({ ...p, category: e.target.value }))}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input required min="1" type="number" className={input} placeholder="Monthly limit (₹)" value={budget.limit} onChange={(e) => setBudget((p) => ({ ...p, limit: e.target.value }))} />
            <button className={`${button} w-full`}>Save Budget</button>
          </form>
        </Modal>
      )}

      {/* Goal Modal */}
      {showGoal && (
        <Modal title="Create Savings Goal" onClose={() => setShowGoal(false)}>
          <form onSubmit={addGoal} className="space-y-3">
            <input required className={input} placeholder="Goal name" value={goal.name} onChange={(e) => setGoal((p) => ({ ...p, name: e.target.value }))} />
            <input required min="1" type="number" className={input} placeholder="Target amount (₹)" value={goal.target} onChange={(e) => setGoal((p) => ({ ...p, target: e.target.value }))} />
            <input min="0" type="number" className={input} placeholder="Already saved (₹)" value={goal.saved} onChange={(e) => setGoal((p) => ({ ...p, saved: e.target.value }))} />
            <input type="date" className={input} value={goal.deadline} onChange={(e) => setGoal((p) => ({ ...p, deadline: e.target.value }))} />
            <button className={`${button} w-full`}>Create Goal</button>
          </form>
        </Modal>
      )}

      {/* Recurring Modal */}
      {showRecurring && (
        <Modal title="Add Recurring Payment" onClose={() => setShowRecurring(false)}>
          <form onSubmit={addRecurring} className="space-y-3">
            <input required className={input} placeholder="Payment name e.g. Netflix" value={recurring.name} onChange={(e) => setRecurring((p) => ({ ...p, name: e.target.value }))} />
            <input required min="1" type="number" className={input} placeholder="Amount (₹)" value={recurring.amount} onChange={(e) => setRecurring((p) => ({ ...p, amount: e.target.value }))} />
            <select className={input} value={recurring.category} onChange={(e) => setRecurring((p) => ({ ...p, category: e.target.value }))}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className={input} value={recurring.frequency} onChange={(e) => setRecurring((p) => ({ ...p, frequency: e.target.value }))}>
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
            </select>
            <label className="text-xs text-[#8B8176]">Next payment date</label>
            <input type="date" className={input} value={recurring.nextDate} onChange={(e) => setRecurring((p) => ({ ...p, nextDate: e.target.value }))} />
            <button className={`${button} w-full`}>Save Payment</button>
          </form>
        </Modal>
      )}

      <p className="text-xs text-[#8B8176]">
        Finance data is stored locally in this browser. No bank account is connected.
      </p>
    </div>
  );
}

function TransactionRow({ item, onDelete }) {
  const isIncome = item.type === "Income";

  return (
    <div className="flex items-center gap-3 border-b border-[#E5DED4] dark:border-[#48443D] pb-3">
      <div className="p-3 rounded-xl bg-[#EEE8DF] dark:bg-[#393630]">
        {isIncome
          ? <ArrowDownRight size={19} className="text-green-600" />
          : <ArrowUpRight size={19} className="text-[#A88D70]" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#24221F] dark:text-[#F5F1EB] truncate">
          {item.title}
        </p>
        <p className="text-xs text-[#8B8176]">
          {item.category} · {item.date}
        </p>
      </div>
      <span className={`text-sm font-semibold ${isIncome ? "text-green-600" : "text-[#24221F] dark:text-[#F5F1EB]"}`}>
        {isIncome ? "+" : "-"}{money(item.amount)}
      </span>
      <button onClick={onDelete} aria-label="Delete transaction">
        <Trash2 size={16} className="text-[#8B8176]" />
      </button>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-[#302E2A] rounded-2xl p-5 shadow-xl">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
            {title}
          </h2>
          <button onClick={onClose}>
            <X size={20} className="text-[#8B8176]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
