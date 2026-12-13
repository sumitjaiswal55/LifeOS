
import { useMemo, useState } from "react";
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, Plus, Trash2,
  Search, ArrowUpRight, ArrowDownRight, Target, Repeat,
  Receipt, X, CalendarDays, ChartNoAxesCombined, CreditCard,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const categories = [
  "Food", "Transport", "Shopping", "Education", "Health",
  "Entertainment", "Bills", "Rent", "Salary", "Freelance",
  "Investment", "Other",
];

const frequencies = ["Weekly", "Monthly", "Quarterly", "Yearly"];

const emptyTransaction = {
  title: "",
  type: "Expense",
  amount: "",
  category: "Food",
  date: today(),
  note: "",
};

export default function Finance() {
  const { data, updateSection } = useLifeOS();
  const finance = data?.finance || {};

  const transactions = finance.transactions || [];
  const budgets = finance.budgets || [];
  const goals = finance.goals || [];
  const recurring = finance.recurring || [];

  const [tab, setTab] = useState("overview");
  const [showTransaction, setShowTransaction] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [showRecurring, setShowRecurring] = useState(false);

  const [transactionForm, setTransactionForm] = useState(emptyTransaction);
  const [budgetForm, setBudgetForm] = useState({ category: "Food", limit: "" });
  const [goalForm, setGoalForm] = useState({
    title: "", target: "", saved: "", deadline: "",
  });
  const [recurringForm, setRecurringForm] = useState({
    title: "", amount: "", category: "Bills",
    frequency: "Monthly", nextDate: today(),
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [month, setMonth] = useState(today().slice(0, 7));

  const updateFinance = (updater) => {
    updateSection("finance", (previous) => {
      const current = {
        transactions: previous?.transactions || [],
        budgets: previous?.budgets || [],
        goals: previous?.goals || [],
        recurring: previous?.recurring || [],
      };
      return updater(current);
    });
  };

  const currentTransactions = transactions.filter(
    (item) => item.date?.slice(0, 7) === month
  );

  const income = currentTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = currentTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const balance = transactions.reduce(
    (sum, item) =>
      sum + (item.type === "Income" ? 1 : -1) * Number(item.amount || 0),
    0
  );

  const savings = income - expenses;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  const addTransaction = (e) => {
    e.preventDefault();
    if (!transactionForm.title.trim() || Number(transactionForm.amount) <= 0)
      return;

    const entry = {
      ...transactionForm,
      id: crypto.randomUUID(),
      title: transactionForm.title.trim(),
      amount: Number(transactionForm.amount),
      createdAt: new Date().toISOString(),
    };

    updateFinance((prev) => ({
      ...prev,
      transactions: [entry, ...prev.transactions],
    }));

    setTransactionForm(emptyTransaction);
    setShowTransaction(false);
  };

  const deleteTransaction = (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    updateFinance((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((item) => item.id !== id),
    }));
  };

  const addBudget = (e) => {
    e.preventDefault();
    if (Number(budgetForm.limit) <= 0) return;

    updateFinance((prev) => ({
      ...prev,
      budgets: [
        ...prev.budgets.filter(
          (item) => item.category !== budgetForm.category
        ),
        {
          id: crypto.randomUUID(),
          category: budgetForm.category,
          limit: Number(budgetForm.limit),
        },
      ],
    }));

    setBudgetForm({ category: "Food", limit: "" });
    setShowBudget(false);
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!goalForm.title.trim() || Number(goalForm.target) <= 0) return;

    updateFinance((prev) => ({
      ...prev,
      goals: [
        {
          ...goalForm,
          id: crypto.randomUUID(),
          title: goalForm.title.trim(),
          target: Number(goalForm.target),
          saved: Math.max(0, Number(goalForm.saved) || 0),
          createdAt: new Date().toISOString(),
        },
        ...prev.goals,
      ],
    }));

    setGoalForm({ title: "", target: "", saved: "", deadline: "" });
    setShowGoal(false);
  };

  const updateGoalSaved = (id, value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0) return;

    updateFinance((prev) => ({
      ...prev,
      goals: prev.goals.map((goal) =>
        goal.id === id
          ? { ...goal, saved: Math.min(amount, Number(goal.target)) }
          : goal
      ),
    }));
  };

  const addRecurring = (e) => {
    e.preventDefault();
    if (!recurringForm.title.trim() || Number(recurringForm.amount) <= 0)
      return;

    updateFinance((prev) => ({
      ...prev,
      recurring: [
        {
          ...recurringForm,
          id: crypto.randomUUID(),
          title: recurringForm.title.trim(),
          amount: Number(recurringForm.amount),
        },
        ...prev.recurring,
      ],
    }));

    setRecurringForm({
      title: "", amount: "", category: "Bills",
      frequency: "Monthly", nextDate: today(),
    });
    setShowRecurring(false);
  };

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = `${item.title} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType =
      typeFilter === "All" || item.type === typeFilter;

    return matchesSearch && matchesType;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const categorySpending = categories
    .map((category) => ({
      category,
      amount: currentTransactions
        .filter(
          (item) =>
            item.type === "Expense" && item.category === category
        )
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const monthlyData = useMemo(() => {
    const result = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const items = transactions.filter(
        (item) => item.date?.slice(0, 7) === key
      );

      result.push({
        key,
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        income: items
          .filter((item) => item.type === "Income")
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),
        expenses: items
          .filter((item) => item.type === "Expense")
          .reduce((sum, item) => sum + Number(item.amount || 0), 0),
      });
    }

    return result;
  }, [transactions]);

  const monthLabel = new Date(`${month}-01T00:00:00`).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" }
  );

  const changeMonth = (amount) => {
    const date = new Date(`${month}-01T00:00:00`);
    date.setMonth(date.getMonth() + amount);
    setMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    );
  };

  const tabs = [
    ["overview", "Overview", Wallet],
    ["transactions", "Transactions", Receipt],
    ["budgets", "Budgets", PiggyBank],
    ["goals", "Savings Goals", Target],
    ["recurring", "Recurring", Repeat],
  ];

  return (
    <div className="min-h-screen bg-[#F5F1EB] px-4 py-6 text-[#24221F] dark:bg-[#242321] dark:text-[#F5F1EB] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-[#8B8176]">
              <Wallet size={16} /> Personal Finance
            </p>
            <h1 className="text-2xl font-semibold sm:text-3xl">Finance</h1>
            <p className="mt-1 text-sm text-[#8B8176]">
              Understand where your money goes.
            </p>
          </div>
          <button
            onClick={() => setShowTransaction(true)}
            className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-5 py-3 text-sm font-medium text-white"
          >
            <Plus size={17} /> Add Transaction
          </button>
        </header>

        <div className="flex gap-2 overflow-x-auto border-b border-[#E5DED4] dark:border-[#48443D]">
          {tabs.map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm ${
                tab === id
                  ? "border-[#A88D70] font-semibold text-[#A88D70]"
                  : "border-transparent text-[#8B8176]"
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#8B8176]">Showing data for</p>
                <h2 className="text-lg font-semibold">{monthLabel}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => changeMonth(-1)} className="rounded-lg border border-[#E5DED4] px-3 py-2 dark:border-[#48443D]">←</button>
                <button onClick={() => setMonth(today().slice(0, 7))} className="rounded-lg border border-[#E5DED4] px-3 py-2 text-xs dark:border-[#48443D]">This month</button>
                <button onClick={() => changeMonth(1)} className="rounded-lg border border-[#E5DED4] px-3 py-2 dark:border-[#48443D]">→</button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric icon={Wallet} label="Recorded Balance" value={money(balance)} subtitle="All recorded transactions" />
              <Metric icon={TrendingUp} label="Income" value={money(income)} subtitle="Selected month" />
              <Metric icon={TrendingDown} label="Expenses" value={money(expenses)} subtitle="Selected month" />
              <Metric icon={PiggyBank} label="Savings Rate" value={`${savingsRate}%`} subtitle={`${money(savings)} net this month`} />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A] lg:col-span-3">
                <div className="mb-5 flex items-center gap-2">
                  <ChartNoAxesCombined size={18} className="text-[#A88D70]" />
                  <h2 className="font-semibold">Cash Flow</h2>
                </div>

                <div className="flex h-56 items-end gap-3">
                  {monthlyData.map((item) => {
                    const max = Math.max(
                      1,
                      ...monthlyData.flatMap((m) => [m.income, m.expenses])
                    );
                    return (
                      <div key={item.key} className="flex h-full flex-1 flex-col justify-end">
                        <div className="flex h-[85%] items-end justify-center gap-1">
                          <div
                            title={`Income: ${money(item.income)}`}
                            className="w-3 rounded-t-md bg-[#A88D70]"
                            style={{ height: `${Math.max(2, item.income / max * 100)}%` }}
                          />
                          <div
                            title={`Expenses: ${money(item.expenses)}`}
                            className="w-3 rounded-t-md bg-[#D8CFC2] dark:bg-[#62594E]"
                            style={{ height: `${Math.max(2, item.expenses / max * 100)}%` }}
                          />
                        </div>
                        <p className="mt-3 text-center text-xs text-[#8B8176]">{item.label}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex gap-5 text-xs text-[#8B8176]">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[#A88D70]" /> Income</span>
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[#D8CFC2]" /> Expenses</span>
                </div>
              </section>

              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A] lg:col-span-2">
                <h2 className="mb-5 font-semibold">Spending by Category</h2>
                {categorySpending.length === 0 ? (
                  <Empty text="No expenses recorded this month." />
                ) : (
                  <div className="space-y-4">
                    {categorySpending.map((item) => (
                      <div key={item.category}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>{item.category}</span>
                          <span className="text-[#8B8176]">{money(item.amount)}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                          <div
                            className="h-full rounded-full bg-[#A88D70]"
                            style={{ width: `${expenses ? item.amount / expenses * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold">Recent Transactions</h2>
                <button onClick={() => setTab("transactions")} className="text-xs text-[#A88D70]">View all</button>
              </div>
              <TransactionList items={transactions.slice(0, 5)} onDelete={deleteTransaction} />
            </section>
          </div>
        )}

        {/* TRANSACTIONS */}
        {tab === "transactions" && (
          <section className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B8176]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transactions..."
                  className="w-full rounded-xl border border-[#E5DED4] bg-white py-3 pl-10 pr-4 text-sm outline-none dark:border-[#48443D] dark:bg-[#302E2A]"
                />
              </div>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-[#E5DED4] bg-white px-4 py-3 text-sm dark:border-[#48443D] dark:bg-[#302E2A]">
                <option>All</option>
                <option>Income</option>
                <option>Expense</option>
              </select>
            </div>
            <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
              <TransactionList items={filteredTransactions} onDelete={deleteTransaction} />
            </section>
          </section>
        )}

        {/* BUDGETS */}
        {tab === "budgets" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Monthly Budgets</h2>
                <p className="text-sm text-[#8B8176]">Track spending against your category limits.</p>
              </div>
              <button onClick={() => setShowBudget(true)} className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm text-white"><Plus size={16} /> Set Budget</button>
            </div>

            {budgets.length === 0 ? (
              <Empty text="Set your first monthly budget." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {budgets.map((budget) => {
                  const spent = currentTransactions
                    .filter((item) => item.type === "Expense" && item.category === budget.category)
                    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
                  const percent = budget.limit > 0 ? spent / budget.limit * 100 : 0;
                  const over = spent > budget.limit;

                  return (
                    <div key={budget.id} className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{budget.category}</h3>
                          <p className="text-xs text-[#8B8176]">Monthly limit: {money(budget.limit)}</p>
                        </div>
                        <button onClick={() => updateFinance((prev) => ({ ...prev, budgets: prev.budgets.filter((item) => item.id !== budget.id) }))} className="text-[#8B8176] hover:text-red-500"><Trash2 size={16} /></button>
                      </div>
                      <div className="mb-2 flex justify-between text-sm">
                        <span>{money(spent)} spent</span>
                        <span className={over ? "text-red-500" : "text-[#8B8176]"}>{Math.round(percent)}%</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                        <div className={`h-full rounded-full ${over ? "bg-red-500" : "bg-[#A88D70]"}`} style={{ width: `${Math.min(100, percent)}%` }} />
                      </div>
                      <p className={`mt-3 text-xs ${over ? "text-red-500" : "text-[#8B8176]"}`}>
                        {over ? `${money(spent - budget.limit)} over budget` : `${money(budget.limit - spent)} remaining`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* SAVINGS GOALS */}
        {tab === "goals" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Savings Goals</h2>
                <p className="text-sm text-[#8B8176]">Give your money a purpose.</p>
              </div>
              <button onClick={() => setShowGoal(true)} className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm text-white"><Plus size={16} /> Create Goal</button>
            </div>

            {goals.length === 0 ? (
              <Empty text="Create a savings goal to get started." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {goals.map((goal) => {
                  const percent = goal.target > 0 ? Math.min(100, goal.saved / goal.target * 100) : 0;
                  return (
                    <div key={goal.id} className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-[#F5F1EB] p-3 text-[#A88D70] dark:bg-[#393630]"><Target size={21} /></div>
                          <div>
                            <h3 className="font-semibold">{goal.title}</h3>
                            <p className="text-xs text-[#8B8176]">{goal.deadline ? `Target: ${goal.deadline}` : "No deadline"}</p>
                          </div>
                        </div>
                        <button onClick={() => updateFinance((prev) => ({ ...prev, goals: prev.goals.filter((item) => item.id !== goal.id) }))} className="text-[#8B8176] hover:text-red-500"><Trash2 size={16} /></button>
                      </div>
                      <div className="mt-6 flex items-end justify-between">
                        <div>
                          <p className="text-xs text-[#8B8176]">Saved so far</p>
                          <p className="text-xl font-semibold">{money(goal.saved)}</p>
                        </div>
                        <p className="text-sm text-[#A88D70]">{Math.round(percent)}%</p>
                      </div>
                      <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                        <div className="h-full rounded-full bg-[#A88D70]" style={{ width: `${percent}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-[#8B8176]">Target: {money(goal.target)}</p>
                      <label className="mt-4 block text-xs text-[#8B8176]">Update saved amount</label>
                      <input type="number" min="0" max={goal.target} value={goal.saved} onChange={(e) => updateGoalSaved(goal.id, e.target.value)} className="mt-2 w-full rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#393630]" />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* RECURRING */}
        {tab === "recurring" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Recurring Payments</h2>
                <p className="text-sm text-[#8B8176]">Track subscriptions, bills and regular payments.</p>
              </div>
              <button onClick={() => setShowRecurring(true)} className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm text-white"><Plus size={16} /> Add Recurring</button>
            </div>

            {recurring.length === 0 ? (
              <Empty text="No recurring payments added yet." />
            ) : (
              <div className="space-y-3">
                {recurring.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5DED4] bg-white p-4 dark:border-[#48443D] dark:bg-[#302E2A]">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#F5F1EB] p-3 text-[#A88D70] dark:bg-[#393630]"><Repeat size={20} /></div>
                      <div>
                        <h3 className="font-medium">{item.title}</h3>
                        <p className="text-xs text-[#8B8176]">{item.category} · {item.frequency} · Next: {item.nextDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-semibold">{money(item.amount)}</p>
                      <button onClick={() => updateFinance((prev) => ({ ...prev, recurring: prev.recurring.filter((r) => r.id !== item.id) }))} className="text-[#8B8176] hover:text-red-500"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TRANSACTION MODAL */}
        {showTransaction && (
          <Modal title="Add Transaction" onClose={() => setShowTransaction(false)}>
            <form onSubmit={addTransaction} className="space-y-4">
              <Field label="Transaction Type">
                <select value={transactionForm.type} onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value })} className={fieldClass}>
                  <option>Expense</option><option>Income</option>
                </select>
              </Field>
              <Field label="Title">
                <input required value={transactionForm.title} onChange={(e) => setTransactionForm({ ...transactionForm, title: e.target.value })} placeholder="e.g. Monthly salary, groceries" className={fieldClass} />
              </Field>
              <Field label="Amount (₹)">
                <input required type="number" min="1" value={transactionForm.amount} onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })} placeholder="0" className={fieldClass} />
              </Field>
              <Field label="Category">
                <select value={transactionForm.category} onChange={(e) => setTransactionForm({ ...transactionForm, category: e.target.value })} className={fieldClass}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Date">
                <input required type="date" value={transactionForm.date} onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })} className={fieldClass} />
              </Field>
              <Field label="Note (optional)">
                <textarea value={transactionForm.note} onChange={(e) => setTransactionForm({ ...transactionForm, note: e.target.value })} rows={2} className={fieldClass} />
              </Field>
              <SubmitButton>Save Transaction</SubmitButton>
            </form>
          </Modal>
        )}

        {/* BUDGET MODAL */}
        {showBudget && (
          <Modal title="Set Monthly Budget" onClose={() => setShowBudget(false)}>
            <form onSubmit={addBudget} className="space-y-4">
              <Field label="Category">
                <select value={budgetForm.category} onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })} className={fieldClass}>
                  {categories.filter((c) => !["Salary", "Freelance", "Investment"].includes(c)).map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Monthly Limit (₹)">
                <input required type="number" min="1" value={budgetForm.limit} onChange={(e) => setBudgetForm({ ...budgetForm, limit: e.target.value })} className={fieldClass} />
              </Field>
              <SubmitButton>Save Budget</SubmitButton>
            </form>
          </Modal>
        )}

        {/* GOAL MODAL */}
        {showGoal && (
          <Modal title="Create Savings Goal" onClose={() => setShowGoal(false)}>
            <form onSubmit={addGoal} className="space-y-4">
              <Field label="Goal Name">
                <input required value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="e.g. New laptop" className={fieldClass} />
              </Field>
              <Field label="Target Amount (₹)">
                <input required type="number" min="1" value={goalForm.target} onChange={(e) => setGoalForm({ ...goalForm, target: e.target.value })} className={fieldClass} />
              </Field>
              <Field label="Already Saved (₹)">
                <input type="number" min="0" value={goalForm.saved} onChange={(e) => setGoalForm({ ...goalForm, saved: e.target.value })} className={fieldClass} />
              </Field>
              <Field label="Deadline (optional)">
                <input type="date" value={goalForm.deadline} onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })} className={fieldClass} />
              </Field>
              <SubmitButton>Create Goal</SubmitButton>
            </form>
          </Modal>
        )}

        {/* RECURRING MODAL */}
        {showRecurring && (
          <Modal title="Add Recurring Payment" onClose={() => setShowRecurring(false)}>
            <form onSubmit={addRecurring} className="space-y-4">
              <Field label="Payment Name">
                <input required value={recurringForm.title} onChange={(e) => setRecurringForm({ ...recurringForm, title: e.target.value })} placeholder="e.g. Netflix, Rent" className={fieldClass} />
              </Field>
              <Field label="Amount (₹)">
                <input required type="number" min="1" value={recurringForm.amount} onChange={(e) => setRecurringForm({ ...recurringForm, amount: e.target.value })} className={fieldClass} />
              </Field>
              <Field label="Category">
                <select value={recurringForm.category} onChange={(e) => setRecurringForm({ ...recurringForm, category: e.target.value })} className={fieldClass}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Frequency">
                <select value={recurringForm.frequency} onChange={(e) => setRecurringForm({ ...recurringForm, frequency: e.target.value })} className={fieldClass}>
                  {frequencies.map((f) => <option key={f}>{f}</option>)}
                </select>
              </Field>
              <Field label="Next Payment Date">
                <input required type="date" value={recurringForm.nextDate} onChange={(e) => setRecurringForm({ ...recurringForm, nextDate: e.target.value })} className={fieldClass} />
              </Field>
              <SubmitButton>Add Payment</SubmitButton>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}

const fieldClass =
  "w-full rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630]";

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-[#24221F] shadow-xl dark:bg-[#302E2A] dark:text-[#F5F1EB]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="text-[#8B8176]"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SubmitButton({ children }) {
  return (
    <button type="submit" className="w-full rounded-xl bg-[#A88D70] py-3 text-sm font-medium text-white hover:opacity-90">
      {children}
    </button>
  );
}

function Metric({ icon: Icon, label, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-[#8B8176]">{label}</p>
        <Icon size={19} className="text-[#A88D70]" />
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-[#8B8176]">{subtitle}</p>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D8CFC2] bg-white px-5 py-12 text-center dark:border-[#48443D] dark:bg-[#302E2A]">
      <Wallet size={30} className="mx-auto mb-3 text-[#A88D70]" />
      <p className="text-sm text-[#8B8176]">{text}</p>
    </div>
  );
}

function TransactionList({ items, onDelete }) {
  if (!items.length) return <Empty text="No transactions found." />;

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between gap-3 border-b border-[#E5DED4] pb-3 last:border-0 dark:border-[#48443D]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-xl bg-[#F5F1EB] p-3 text-[#A88D70] dark:bg-[#393630]">
              {item.type === "Income" ? <ArrowDownRight size={19} /> : <ArrowUpRight size={19} />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="text-xs text-[#8B8176]">{item.category} · {item.date}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <p className={`text-sm font-semibold ${item.type === "Income" ? "text-green-600" : "text-red-500"}`}>
              {item.type === "Income" ? "+" : "-"}{money(item.amount)}
            </p>
            <button onClick={() => onDelete(item.id)} className="text-[#8B8176] hover:text-red-500" title="Delete">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
