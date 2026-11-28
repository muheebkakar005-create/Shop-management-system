import { useState, useMemo } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Printer,
  ChevronDown,
  ChevronUp,
  X,
  ShieldCheck,
  Smartphone,
  IdCard,
} from 'lucide-react';
import { fmtPKR, getTimestamp } from '../db';

function DeviceDetailModal({ device, currency, onClose }) {
  const [zoomImg, setZoomImg] = useState(null);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h3>Device Details — {device.model}</h3>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div style={{ padding: 22 }}>
          <div className="grid-2" style={{ gap: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Type', device.type],
                ['Model', device.model],
                ['Color', device.color || '—'],
                ['IMEI / Serial', device.serial],
                ['RAM / Storage', `${device.ram || '—'} / ${device.rom || '—'}`],
                ['PTA Status', device.ptaStatus],
                ['Condition', device.condition],
              ].map(([k, v]) => (
                <div key={k} style={{ fontSize: '0.88rem' }}>
                  <div className="text-xs text-muted" style={{ marginBottom: 2 }}>{k}</div>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Supplier Name', device.supplierName],
                ['Supplier CNIC / Contact', device.supplierCnic],
                ['Buying Cost', fmtPKR(device.buyingPrice, currency)],
                ['Added On', device.buyDate],
                ['Status', device.status],
                ['Notes', device.notes || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ fontSize: '0.88rem' }}>
                  <div className="text-xs text-muted" style={{ marginBottom: 2 }}>{k}</div>
                  <strong style={k === 'Buying Cost' ? { color: 'var(--primary)', fontSize: '1rem' } : {}}>{v}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Pictures */}
          <div className="grid-2" style={{ gap: 14 }}>
            <div>
              <div className="text-xs text-muted" style={{ marginBottom: 6, fontWeight: 700 }}>Device Intake Photo</div>
              {device.devPicData ? (
                <img
                  src={device.devPicData}
                  alt="Device"
                  onClick={() => setZoomImg(device.devPicData)}
                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
                />
              ) : (
                <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No photo uploaded
                </div>
              )}
            </div>
            <div>
              <div className="text-xs text-muted" style={{ marginBottom: 6, fontWeight: 700 }}>Seller CNIC Photo</div>
              {device.cnicPicData ? (
                <img
                  src={device.cnicPicData}
                  alt="Seller CNIC"
                  onClick={() => setZoomImg(device.cnicPicData)}
                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
                />
              ) : (
                <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No photo uploaded
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {zoomImg && (
        <div className="modal-bg" style={{ zIndex: 10000 }} onClick={() => setZoomImg(null)}>
          <img src={zoomImg} alt="Enlarged" style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, boxShadow: '0 20px 50px rgba(0,0,0,0.7)' }} />
        </div>
      )}
    </div>
  );
}

// Sale Detail Modal (Including Buyer's CNIC and Phone Picture!)
function SaleDetailModal({ sale, currency, onClose, onPrint }) {
  const [zoomImg, setZoomImg] = useState(null);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h3>Sale Record #{sale.billId}</h3>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div style={{ padding: 22 }}>
          <div className="grid-2" style={{ gap: 16, marginBottom: 20 }}>
            <div>
              <div className="text-xs text-muted">Item / Description</div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginTop: 3 }}>{sale.model}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                IMEI: {sale.serial}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Sold On: {sale.sellDate}
              </div>
            </div>

            <div>
              <div className="text-xs text-muted">Customer Details</div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: 3 }}>{sale.customerName}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Phone: {sale.customerPhone}
              </div>
              {sale.customerCnicNumber && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  CNIC: {sale.customerCnicNumber}
                </div>
              )}
              <div style={{ marginTop: 6 }}>
                <span className="pill-badge badge-blue">{sale.paymentMode || 'Cash'}</span>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '14px',
              background: 'var(--bg-subtle)',
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 20,
            }}
          >
            <div>
              <div className="text-xs text-muted">Sale Price</div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{fmtPKR(sale.salePrice, currency)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="text-xs text-muted">Realized Profit</div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', color: sale.profit >= 0 ? '#10b981' : '#f43f5e' }}>
                {sale.profit >= 0 ? '+' : ''}{fmtPKR(sale.profit, currency)}
              </div>
            </div>
          </div>

          {/* CRITICAL: Buyer CNIC & Sold Phone Pictures */}
          <div
            style={{
              padding: '16px',
              background: 'var(--bg-card)',
              borderRadius: 12,
              border: '1px solid var(--border)',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary)', marginBottom: 12 }}>
              <ShieldCheck size={16} /> Buyer Verified Security Proofs
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              <div>
                <div className="text-xs text-muted" style={{ marginBottom: 6, fontWeight: 700 }}>
                  Buyer CNIC Picture
                </div>
                {sale.buyerCnicPic ? (
                  <img
                    src={sale.buyerCnicPic}
                    alt="Buyer CNIC"
                    onClick={() => setZoomImg(sale.buyerCnicPic)}
                    style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
                  />
                ) : (
                  <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No CNIC photo attached
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs text-muted" style={{ marginBottom: 6, fontWeight: 700 }}>
                  Sold Phone Picture
                </div>
                {sale.soldPhonePic ? (
                  <img
                    src={sale.soldPhonePic}
                    alt="Sold Phone"
                    onClick={() => setZoomImg(sale.soldPhonePic)}
                    style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}
                  />
                ) : (
                  <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No phone photo attached
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            className="btn btn-cyan btn-block"
            onClick={() => {
              onClose();
              onPrint(sale);
            }}
          >
            <Printer size={16} /> Re-print Invoice
          </button>
        </div>
      </div>

      {zoomImg && (
        <div className="modal-bg" style={{ zIndex: 10000 }} onClick={() => setZoomImg(null)}>
          <img src={zoomImg} alt="Zoom" style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, boxShadow: '0 20px 50px rgba(0,0,0,0.7)' }} />
        </div>
      )}
    </div>
  );
}

export default function History({ db, updateDB, showToast, setInvoice }) {
  const { inventory, sales, settings } = db;
  const { currency } = settings;

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('sales'); // sales | stock
  const [viewDevice, setViewDevice] = useState(null);
  const [viewSale, setViewSale] = useState(null);
  const [stockFilter, setStockFilter] = useState('Available');

  const filteredStock = useMemo(() => {
    let items = inventory;
    if (stockFilter !== 'All') items = items.filter((p) => p.status === stockFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(
        (p) =>
          p.serial?.toLowerCase().includes(q) ||
          p.model?.toLowerCase().includes(q) ||
          p.supplierName?.toLowerCase().includes(q) ||
          p.ptaStatus?.toLowerCase().includes(q)
      );
    }
    return [...items].reverse();
  }, [inventory, query, stockFilter]);

  const filteredSales = useMemo(() => {
    let list = [...sales].reverse();
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (s) =>
          s.serial?.toLowerCase().includes(q) ||
          s.model?.toLowerCase().includes(q) ||
          s.customerName?.toLowerCase().includes(q) ||
          s.customerPhone?.includes(q) ||
          s.customerCnicNumber?.includes(q) ||
          String(s.billId).includes(q)
      );
    }
    return list;
  }, [sales, query]);

  const deleteDevice = (id) => {
    if (!confirm('Permanently delete this device from database?')) return;
    updateDB((prev) => ({ ...prev, inventory: prev.inventory.filter((p) => p.id !== id) }));
    showToast('Device removed from stock.', 'warning');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <h1 style={{ fontSize: '1.15rem' }}>Khata & History</h1>
        <p className="text-soft text-xs" style={{ marginTop: 2 }}>
          Search IMEI, verify sales photos & manage stock
        </p>
      </div>

      {/* Search Bar + Tabs */}
      <div
        className="card"
        style={{ padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search IMEI, Name, Bill #..."
            style={{ paddingLeft: 30, borderRadius: 20, fontSize: '0.78rem', padding: '6px 10px 6px 30px' }}
          />
        </div>
        <div className="flex gap-1">
          <button
            className={`btn ${tab === 'sales' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 20, padding: '5px 12px', fontSize: '0.75rem' }}
            onClick={() => setTab('sales')}
          >
            Sales ({sales.length})
          </button>
          <button
            className={`btn ${tab === 'stock' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: 20, padding: '5px 12px', fontSize: '0.75rem' }}
            onClick={() => setTab('stock')}
          >
            Stock ({inventory.filter((p) => p.status === 'Available').length})
          </button>
        </div>
      </div>

      {/* SALES TAB */}
      {tab === 'sales' && (
        <div className="card">
          <div className="card-header">
            <h3 style={{ fontSize: '0.9rem' }}>Verified Sales</h3>
            <div style={{ fontSize: '0.75rem' }}>
              Total: <strong style={{ color: 'var(--primary)' }}>
                {fmtPKR(sales.reduce((s, x) => s + (x.salePrice || 0), 0), currency)}
              </strong>
            </div>
          </div>
          <div className="table-wrap">
            {filteredSales.length === 0 ? (
              <div className="text-center text-muted" style={{ padding: '40px 0' }}>No sales records found.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Bill #</th>
                    <th>Device</th>
                    <th>Customer</th>
                    <th>Photos</th>
                    <th>Sale Price</th>
                    <th>Profit</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((s) => (
                    <tr key={s.billId}>
                      <td className="text-xs text-muted">{s.sellDate}</td>
                      <td><strong>#{s.billId}</strong></td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{s.model}</div>
                        <div className="text-xs text-muted">IMEI: {s.serial}</div>
                      </td>
                      <td>
                        <div>{s.customerName}</div>
                        <div className="text-xs text-muted">{s.customerPhone}</div>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          {s.buyerCnicPic ? (
                            <span className="pill-badge badge-pta" title="CNIC Photo Uploaded">CNIC ✓</span>
                          ) : (
                            <span className="pill-badge badge-used">No CNIC</span>
                          )}
                          {s.soldPhonePic ? (
                            <span className="pill-badge badge-grade" title="Phone Photo Uploaded">Phone ✓</span>
                          ) : (
                            <span className="pill-badge badge-used">No Phone</span>
                          )}
                        </div>
                      </td>
                      <td><strong>{fmtPKR(s.salePrice, currency)}</strong></td>
                      <td style={{ color: s.profit >= 0 ? '#10b981' : '#f43f5e', fontWeight: 800 }}>
                        {s.profit >= 0 ? '+' : ''}{fmtPKR(s.profit, currency)}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className="btn btn-ghost btn-icon"
                            onClick={() => setViewSale(s)}
                            title="View Details & Proof Photos"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon"
                            onClick={() => setInvoice(s)}
                            title="Print Invoice"
                          >
                            <Printer size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* STOCK TAB */}
      {tab === 'stock' && (
        <div className="card">
          <div className="card-header">
            <h3>Inventory Vault</h3>
            <div className="flex gap-2">
              {['Available', 'Sold', 'All'].map((f) => (
                <button
                  key={f}
                  className={`btn ${stockFilter === f ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '6px 14px', fontSize: '0.82rem', borderRadius: 20 }}
                  onClick={() => setStockFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="table-wrap">
            {filteredStock.length === 0 ? (
              <div className="text-center text-muted" style={{ padding: '40px 0' }}>No stock items found.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Added</th>
                    <th>Device</th>
                    <th>Serial / IMEI</th>
                    <th>Cost</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStock.map((p) => (
                    <tr key={p.id || p.serial}>
                      <td className="text-xs text-muted">{p.buyDate}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.model}</div>
                        <div className="text-xs text-muted">{p.ram}/{p.rom} · {p.ptaStatus}</div>
                      </td>
                      <td><code>{p.serial}</code></td>
                      <td style={{ fontWeight: 800, color: 'var(--primary)' }}>{fmtPKR(p.buyingPrice, currency)}</td>
                      <td>
                        <span className={`pill-badge ${p.status === 'Available' ? 'badge-pta' : 'badge-used'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className="btn btn-ghost btn-icon"
                            onClick={() => setViewDevice(p)}
                            title="View Device Info"
                          >
                            <Eye size={15} />
                          </button>
                          {p.status === 'Available' && (
                            <button
                              className="btn btn-danger btn-icon"
                              onClick={() => deleteDevice(p.id || p.serial)}
                              title="Delete Item"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {viewDevice && (
        <DeviceDetailModal
          device={viewDevice}
          currency={currency}
          onClose={() => setViewDevice(null)}
        />
      )}

      {viewSale && (
        <SaleDetailModal
          sale={viewSale}
          currency={currency}
          onClose={() => setViewSale(null)}
          onPrint={(s) => setInvoice(s)}
        />
      )}
    </div>
  );
}
