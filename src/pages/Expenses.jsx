import { useState } from 'react';
import { Plus, Trash2, Receipt } from 'lucide-react';
import { getTimestamp, fmtPKR, uid } from '../db';

const CATEGORIES = [
  'Shop Rent', 'Electricity / Bills', 'Staff Salary', 'Tea / Snacks',
  'Transport', 'Supplies', 'Repairs', 'Marketing', 'Other',
];

export default function Expenses({ db, updateDB, showToast }) {
  const { expenses, settings } = db;
  const { currency } = settings;

  const [form, setForm] = useState({ title: '', amount: '', category: 'Shop Rent', note: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Required';
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) e.amount = 'Valid amount';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const record = {
      id: uid(),
      title: form.title.trim(),
      amount: parseFloat(form.amount),
      category: form.category,
      note: form.note.trim(),
      date: getTimestamp(),
      timestamp: Date.now(),
    };
    updateDB((prev) => ({ ...prev, expenses: [...prev.expenses, record] }));
    showToast('Expense recorded');
    setForm({ title: '', amount: '', category: 'Shop Rent', note: '' });
    setErrors({});
  };

  const deleteExpense = (id) => {
    if (!confirm('Delete this expense?')) return;
    updateDB((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
    showToast('Expense removed', 'warning');
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <h1 style={{ fontSize: '1.15rem' }}>Daily Expenses</h1>
        <p className="text-soft text-xs" style={{ marginTop: 2 }}>
          Log shop costs to accurately track net profit
        </p>
      </div>

      {/* Add Form */}
      <form className="card card-body" onSubmit={handleAdd}>
        <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
          <Receipt size={16} color="var(--accent)" />
          <h3 style={{ fontSize: '0.92rem' }}>Add Expense</h3>
        </div>

        <div className="grid-2" style={{ marginBottom: 8 }}>
          <div className="input-group">
            <label>Title</label>
            <input
              value={form.title}
              placeholder="e.g. Electricity bill"
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="input-group">
            <label>Amount ({currency})</label>
            <input
              type="number"
              value={form.amount}
              placeholder="e.g. 4500"
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <div className="input-group">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>Note (optional)</label>
            <input
              value={form.note}
              placeholder="Any details..."
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          <Plus size={14} /> Record Expense
        </button>
      </form>

      {/* Expenses List */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ fontSize: '0.9rem' }}>Recent Expenses</h3>
          <div style={{ fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 800 }}>
            Total: {fmtPKR(totalExpenses, currency)}
          </div>
        </div>
        <div className="table-wrap">
          {expenses.length === 0 ? (
            <div className="text-center text-muted text-xs" style={{ padding: '24px 0' }}>
              No expenses recorded yet.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {[...expenses].reverse().map((exp) => (
                  <tr key={exp.id}>
                    <td className="text-xs text-muted">{exp.date}</td>
                    <td><strong>{exp.title}</strong></td>
                    <td><span className="pill-badge badge-used">{exp.category}</span></td>
                    <td style={{ color: 'var(--danger)', fontWeight: 700 }}>
                      {fmtPKR(exp.amount, currency)}
                    </td>
                    <td>
                      <button className="btn-icon" onClick={() => deleteExpense(exp.id)} style={{ padding: 2 }}>
                        <Trash2 size={13} color="var(--danger)" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
