import { useState, useEffect, useCallback } from 'react';
import { loadDB, saveDB } from './db';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Purchase from './pages/Purchase';
import Sell from './pages/Sell';
import History from './pages/History';
import Expenses from './pages/Expenses';
import Settings from './pages/Settings';
import InvoiceModal from './components/InvoiceModal';
import Toast from './components/Toast';

const PAGES = ['dashboard', 'purchase', 'sell', 'history', 'expenses', 'settings'];

export default function App() {
  const [db, setDB] = useState(loadDB);
  const [page, setPage] = useState('dashboard');
  const [invoice, setInvoice] = useState(null);
  const [toast, setToast] = useState(null);

  // Persist on every db change
  useEffect(() => {
    saveDB(db);
  }, [db]);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const updateDB = useCallback((updater) => {
    setDB((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return next;
    });
  }, []);

  return (
    <div className="app-shell" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar page={page} setPage={setPage} db={db} />

      <main className="app-main-content">
        {page === 'dashboard' && (
          <Dashboard db={db} setPage={setPage} />
        )}
        {page === 'purchase' && (
          <Purchase db={db} updateDB={updateDB} showToast={showToast} />
        )}
        {page === 'sell' && (
          <Sell db={db} updateDB={updateDB} showToast={showToast} setInvoice={setInvoice} />
        )}
        {page === 'history' && (
          <History db={db} updateDB={updateDB} showToast={showToast} setInvoice={setInvoice} />
        )}
        {page === 'expenses' && (
          <Expenses db={db} updateDB={updateDB} showToast={showToast} />
        )}
        {page === 'settings' && (
          <Settings db={db} updateDB={updateDB} showToast={showToast} />
        )}
      </main>

      {invoice && (
        <InvoiceModal
          sale={invoice}
          settings={db.settings}
          onClose={() => setInvoice(null)}
        />
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} key={toast.id} />}
    </div>
  );
}
