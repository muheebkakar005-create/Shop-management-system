import { useState } from 'react';
import { Save, Download, Upload, Trash2, Store, Database, AlertTriangle, Sparkles } from 'lucide-react';
import { exportBackup, importBackup, DEMO_PHONES } from '../db';

export default function Settings({ db, updateDB, showToast }) {
  const [form, setForm] = useState({ ...db.settings });

  const handleSave = (e) => {
    e.preventDefault();
    updateDB((prev) => ({ ...prev, settings: { ...form } }));
    showToast('Shop details saved!');
  };

  const handleExport = () => {
    exportBackup(db);
    showToast('Backup downloaded!');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    importBackup(
      file,
      (data) => {
        updateDB(() => data);
        showToast('Backup restored successfully!');
      },
      (err) => showToast(err, 'danger')
    );
    e.target.value = '';
  };

  const handleLoadDemoPhones = () => {
    updateDB((prev) => ({
      ...prev,
      inventory: [...DEMO_PHONES],
    }));
    showToast('10 Demo Phones loaded into Stock!', 'success');
  };

  const handleClearData = () => {
    if (!confirm('⚠️ WARNING: This will delete ALL inventory, sales, and expenses. Type DELETE to confirm.')) return;
    const input = prompt('Type DELETE to confirm:');
    if (input !== 'DELETE') {
      showToast('Cancelled — data kept intact.', 'info');
      return;
    }
    updateDB(() => ({
      ...db,
      inventory: [],
      sales: [],
      expenses: [],
      nextBillId: 1001,
    }));
    showToast('All database records cleared!', 'warning');
  };

  const stats = [
    ['Total Devices Added', db.inventory.length],
    ['Available in Stock', db.inventory.filter((p) => p.status === 'Available').length],
    ['Total Sales Count', db.sales.length],
    ['Total Expenses', db.expenses.length],
    ['Next Invoice #', `#${db.nextBillId}`],
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Page Header */}
      <div>
        <h1 style={{ fontSize: '1.15rem' }}>Settings</h1>
        <p className="text-soft text-xs" style={{ marginTop: 2 }}>
          Manage shop identity, receipt details & data backup
        </p>
      </div>

      {/* Shop Information Form */}
      <form className="card card-body" onSubmit={handleSave}>
        <div className="flex items-center gap-2" style={{ marginBottom: 12 }}>
          <Store size={16} color="var(--accent)" />
          <h3 style={{ fontSize: '0.92rem' }}>Shop Information</h3>
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="input-group">
            <label>Shop Name</label>
            <input
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              placeholder="e.g. Mohib Shop"
            />
          </div>
          <div className="input-group">
            <label>Owner Name</label>
            <input
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              placeholder="e.g. Muheeb Kakar"
            />
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="input-group">
            <label>Phone Number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="e.g. 03166829982"
            />
          </div>
          <div className="input-group">
            <label>Currency</label>
            <input
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              placeholder="Rs."
            />
          </div>
        </div>

        <div className="input-group" style={{ marginBottom: 14 }}>
          <label>Shop Address (Printed on Invoice)</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="e.g. Main Market, Quetta"
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          <Save size={14} /> Save Details
        </button>
      </form>

      {/* Database Summary */}
      <div className="card card-body">
        <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
          <Database size={16} color="var(--accent)" />
          <h3 style={{ fontSize: '0.92rem' }}>Database Overview</h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {stats.map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between items-center text-xs"
              style={{
                padding: '6px 0',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              <span className="text-soft">{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={handleLoadDemoPhones}
          style={{
            marginTop: 12,
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
            fontSize: '0.8rem',
            padding: '7px 12px',
          }}
        >
          <Sparkles size={14} /> Reset & Load 10 Demo Phones
        </button>
      </div>

      {/* Backup & Restore */}
      <div className="card card-body">
        <h3 style={{ fontSize: '0.92rem', marginBottom: 6 }}>Backup & Restore</h3>
        <p className="text-xs text-soft" style={{ marginBottom: 12 }}>
          Data is saved safely in this browser. Export regularly to download a copy.
        </p>

        <div className="grid-2" style={{ gap: 8, marginBottom: 14 }}>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={14} /> Export Backup
          </button>
          <label className="btn btn-ghost" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Import Backup
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-light)',
            paddingTop: 12,
          }}
        >
          <div className="flex items-center gap-1 text-xs text-danger" style={{ marginBottom: 8, fontWeight: 700 }}>
            <AlertTriangle size={13} /> Danger Zone
          </div>
          <button type="button" className="btn btn-danger btn-block" onClick={handleClearData} style={{ fontSize: '0.75rem', padding: '6px 10px' }}>
            <Trash2 size={13} /> Reset All Shop Data
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center text-xs text-muted" style={{ padding: '4px 0 10px' }}>
        <div><strong>Mohib Shop POS</strong> · Ivory & Espresso Edition</div>
        <div style={{ marginTop: 2 }}>Developed by Muheeb Kakar · 03166829982</div>
      </div>
    </div>
  );
}
