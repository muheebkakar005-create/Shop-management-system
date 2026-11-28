import { useState } from 'react';
import {
  TrendingUp,
  Package,
  DollarSign,
  ShoppingCart,
  ArrowRight,
  Plus,
  Receipt,
  Smartphone,
  ChevronDown,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { fmtPKR } from '../db';

export default function Dashboard({ db, setPage }) {
  const { inventory, sales, expenses, settings } = db;
  const { currency } = settings;

  const [timeframe, setTimeframe] = useState('This Month');

  const available = inventory.filter((p) => p.status === 'Available');
  const totalStockValue = available.reduce((s, p) => s + (p.buyingPrice || 0), 0);
  const totalRevenue = sales.reduce((s, p) => s + (p.salePrice || 0), 0);
  const totalProfit = sales.reduce((s, p) => s + (p.profit || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);
  const netProfit = totalProfit - totalExpenses;

  // Recent sales (latest 5)
  const recentSales = [...sales].reverse().slice(0, 5);

  // Profit margin %
  const profitMargin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // Monthly sales target (simulated target for visual gauge inspired by reference)
  const monthlyTarget = 100000;
  const targetPercent = Math.min(100, Math.round((totalRevenue / monthlyTarget) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 1. Header Greeting & Timeframe Filter (Matches reference mockup) */}
      <div className="flex items-center justify-between" style={{ paddingTop: 2 }}>
        <div>
          <div className="flex items-center gap-1" style={{ color: 'var(--accent)', fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>
            <Sparkles size={12} />
            <span>{settings?.shopName || 'Mohib Shop'}</span>
          </div>
          <h1 style={{ fontSize: '1.18rem', fontWeight: 800, letterSpacing: '-0.3px', color: 'var(--text-main)', lineHeight: 1.15 }}>
            Welcome back, {settings?.ownerName?.split(' ')[0] || 'Muheeb'}
          </h1>
          <p className="text-soft text-xs" style={{ marginTop: 2 }}>
            Store overview & retail performance
          </p>
        </div>

        {/* Timeframe pill */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: '5px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--text-soft)',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <Calendar size={12} color="var(--accent)" />
          <span>{timeframe}</span>
          <ChevronDown size={11} />
        </div>
      </div>

      {/* 2. Side-by-Side 2-Column Metrics Cards (Matches reference image) */}
      <div className="grid-2-mobile">
        {/* Net Profit Card */}
        <div
          className="card"
          style={{
            padding: '12px 14px',
            background: 'var(--bg-card)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
            <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Net Profit
            </span>
            <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', padding: '4px', borderRadius: 6 }}>
              <TrendingUp size={13} />
            </div>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: netProfit >= 0 ? 'var(--text-main)' : 'var(--danger)', letterSpacing: '-0.4px' }}>
            {fmtPKR(netProfit, currency)}
          </div>
          <div className="flex items-center gap-1" style={{ marginTop: 4, fontSize: '0.66rem', color: 'var(--success)', fontWeight: 700 }}>
            <span>▲ +{profitMargin}% margin</span>
          </div>
        </div>

        {/* Active Stock Card */}
        <div
          className="card"
          style={{
            padding: '12px 14px',
            background: 'var(--bg-card)',
            cursor: 'pointer',
          }}
          onClick={() => setPage('history')}
        >
          <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
            <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Total Stock
            </span>
            <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', padding: '4px', borderRadius: 6 }}>
              <Package size={13} />
            </div>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.4px' }}>
            {available.length} Devices
          </div>
          <div style={{ marginTop: 4, fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Worth {fmtPKR(totalStockValue, currency)}
          </div>
        </div>
      </div>

      {/* 3. Hero Revenue & Performance Card with Arc Gauge (Inspired by second mockup) */}
      <div
        className="card"
        style={{
          padding: '14px 16px',
          background: 'var(--bg-card)',
          position: 'relative',
        }}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.4 }}>
              Total Sales Revenue
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px', marginTop: 2 }}>
              {fmtPKR(totalRevenue, currency)}
            </div>
          </div>

          {/* Mini Arc Progress Indicator */}
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: 'conic-gradient(var(--accent) ' + targetPercent + '%, var(--bg-subtle) 0)',
                padding: 4,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'var(--bg-card)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.68rem',
                  fontWeight: 900,
                  color: 'var(--text-main)',
                }}
              >
                {sales.length}
              </div>
            </div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: 2 }}>
              {sales.length} {sales.length === 1 ? 'Sale' : 'Sales'}
            </div>
          </div>
        </div>

        {/* Breakdown bar */}
        <div style={{ background: 'var(--bg-subtle)', borderRadius: 8, padding: '7px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '0.70rem' }}>
          <span>Gross Margin: <strong style={{ color: 'var(--accent)' }}>{fmtPKR(totalProfit, currency)}</strong></span>
          <span>Expenses: <strong style={{ color: 'var(--danger)' }}>{fmtPKR(totalExpenses, currency)}</strong></span>
        </div>
      </div>

      {/* 4. Quick Action Shortcuts */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        <button
          type="button"
          className="action-pill-btn action-pill-primary"
          onClick={() => setPage('sell')}
        >
          <ShoppingCart size={13} />
          <span>+ New Sale</span>
        </button>

        <button
          type="button"
          className="action-pill-btn"
          onClick={() => setPage('purchase')}
        >
          <Plus size={13} />
          <span>+ Add Stock</span>
        </button>

        <button
          type="button"
          className="action-pill-btn"
          onClick={() => setPage('expenses')}
        >
          <Receipt size={13} />
          <span>⚡ Expense</span>
        </button>

        <button
          type="button"
          className="action-pill-btn"
          onClick={() => setPage('history')}
        >
          <Package size={13} />
          <span>Vault ({available.length})</span>
        </button>
      </div>

      {/* 5. Selling Product History (Directly modeled after Phone 2 in the user's reference mockup!) */}
      <div className="card">
        <div className="card-header" style={{ padding: '10px 14px' }}>
          <h3 style={{ fontSize: '0.88rem', fontWeight: 800 }}>Selling Product History</h3>
          <button
            className="btn btn-ghost"
            style={{ padding: '3px 8px', fontSize: '0.70rem', borderRadius: 14 }}
            onClick={() => setPage('history')}
          >
            All <ArrowRight size={11} />
          </button>
        </div>

        <div style={{ padding: '4px 0' }}>
          {recentSales.length === 0 ? (
            <div className="text-center text-muted text-xs" style={{ padding: '24px 16px' }}>
              <Smartphone size={24} style={{ opacity: 0.4, margin: '0 auto 6px' }} />
              <div>No sales recorded yet</div>
              <button
                className="btn btn-primary"
                style={{ marginTop: 10, fontSize: '0.75rem', padding: '6px 14px', borderRadius: 20 }}
                onClick={() => setPage('sell')}
              >
                + Make First Sale
              </button>
            </div>
          ) : (
            recentSales.map((s) => {
              const brandInitial = (s.model || 'P').charAt(0).toUpperCase();
              return (
                <div
                  key={s.billId}
                  onClick={() => setPage('history')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderBottom: '1px solid var(--border-light)',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-subtle)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* Left: Device Icon & Title */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: 'var(--primary)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.85rem',
                        fontWeight: 900,
                        flexShrink: 0,
                      }}
                    >
                      {brandInitial}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.2 }}>
                        {s.model}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        Bill #{s.billId} · {s.customerName}
                      </div>
                    </div>
                  </div>

                  {/* Right: Price & Profit */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                      {fmtPKR(s.salePrice, currency)}
                    </div>
                    <div
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        color: s.profit >= 0 ? 'var(--success)' : 'var(--danger)',
                        marginTop: 1,
                      }}
                    >
                      {s.profit >= 0 ? '+' : ''}{fmtPKR(s.profit, currency)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
