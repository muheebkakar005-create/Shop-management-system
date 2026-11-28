import { Printer, X, ShieldCheck } from 'lucide-react';
import { fmtPKR } from '../db';

export default function InvoiceModal({ sale, settings, onClose }) {
  const { shopName, ownerName, phone, address, currency } = settings;

  return (
    <div className="modal-bg" onClick={onClose}>
      <div
        className="modal-box print-area"
        style={{ maxWidth: 560 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Printable Invoice Container */}
        <div
          id="invoice-printable"
          style={{
            background: '#ffffff',
            color: '#0f172a',
            padding: '32px 28px',
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, monospace",
            borderRadius: 14,
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 20, borderBottom: '2px solid #0f172a', paddingBottom: 14 }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: -0.5 }}>
              {shopName.toUpperCase()}
            </div>
            <div style={{ fontSize: '0.85rem', marginTop: 4, color: '#334155' }}>
              Owner: <strong>{ownerName}</strong> · Phone: <strong>{phone}</strong>
            </div>
            {address && (
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{address}</div>
            )}
            <div style={{ fontSize: '0.75rem', marginTop: 4, color: '#64748b', fontWeight: 600 }}>
              Mobiles, Laptops, Accessories & Trade-in POS
            </div>
          </div>

          {/* Bill Info */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 18,
              fontSize: '0.85rem',
              lineHeight: 1.5,
            }}
          >
            <div>
              <div><strong>Bill No:</strong> #{sale.billId}</div>
              <div><strong>Date:</strong> {sale.sellDate}</div>
              <div><strong>Payment:</strong> {sale.paymentMode || 'Cash'}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div><strong>Customer:</strong> {sale.customerName}</div>
              <div><strong>Phone:</strong> {sale.customerPhone}</div>
              {sale.customerCnicNumber && (
                <div><strong>CNIC:</strong> {sale.customerCnicNumber}</div>
              )}
            </div>
          </div>

          {/* Item Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 18, fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #0f172a', background: '#f8fafc' }}>
                <th style={{ padding: '8px 6px', textAlign: 'left' }}>Item Description</th>
                <th style={{ padding: '8px 6px', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {sale.items && sale.items.length > 0 ? (
                sale.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '10px 6px' }}>
                      <strong>{item.model || item.name}</strong>
                      {item.qty > 1 && <span> (x{item.qty})</span>}
                      {item.serial && (
                        <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 2 }}>
                          IMEI: {item.serial} {item.ptaStatus && `· ${item.ptaStatus}`}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'right', fontWeight: 700 }}>
                      {fmtPKR((item.salePrice || 0) * (item.qty || 1), currency)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td style={{ padding: '10px 6px' }}>
                    <strong>{sale.model}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 2 }}>
                      IMEI: {sale.serial} {sale.ptaStatus && `· ${sale.ptaStatus}`}
                    </div>
                  </td>
                  <td style={{ padding: '10px 6px', textAlign: 'right', fontWeight: 700 }}>
                    {fmtPKR(sale.salePrice, currency)}
                  </td>
                </tr>
              )}

              {/* Trade In Deduction */}
              {sale.tradeIn && (
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#7e22ce' }}>
                  <td style={{ padding: '8px 6px' }}>
                    <strong>⇄ Customer Trade-in Discount:</strong> {sale.tradeIn.model}
                  </td>
                  <td style={{ padding: '8px 6px', textAlign: 'right', fontWeight: 700 }}>
                    -{fmtPKR(sale.tradeIn.value, currency)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Grand Total */}
          <div
            style={{
              borderTop: '2px solid #0f172a',
              paddingTop: 12,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '1.25rem',
              fontWeight: 900,
            }}
          >
            <span>Grand Total:</span>
            <span>{fmtPKR(sale.salePrice, currency)}</span>
          </div>

          {/* Photos Verification Proof Section (CNIC & Phone) */}
          {(sale.buyerCnicPic || sale.soldPhonePic) && (
            <div
              style={{
                marginTop: 20,
                padding: '12px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  color: '#0369a1',
                  marginBottom: 8,
                  textTransform: 'uppercase',
                }}
              >
                <ShieldCheck size={14} /> Security Proof Photos Attached
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {sale.buyerCnicPic && (
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 4, fontWeight: 700 }}>
                      Buyer CNIC Photo
                    </div>
                    <img
                      src={sale.buyerCnicPic}
                      alt="Buyer CNIC"
                      style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6, border: '1px solid #cbd5e1' }}
                    />
                  </div>
                )}
                {sale.soldPhonePic && (
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: 4, fontWeight: 700 }}>
                      Sold Phone Photo
                    </div>
                    <img
                      src={sale.soldPhonePic}
                      alt="Sold Phone"
                      style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6, border: '1px solid #cbd5e1' }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer note */}
          <div
            style={{
              textAlign: 'center',
              marginTop: 24,
              paddingTop: 12,
              borderTop: '1px dashed #cbd5e1',
              fontSize: '0.78rem',
              color: '#64748b',
            }}
          >
            <div style={{ fontStyle: 'italic', fontWeight: 600 }}>
              "Thank you for choosing {shopName}!"
            </div>
            <div style={{ fontSize: '0.72rem', marginTop: 4 }}>
              System by Muheeb Kakar · 03166829982
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            padding: '14px 20px',
            background: 'var(--bg-card)',
            borderTop: '1px solid var(--border)',
            borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
          }}
        >
          <button
            className="btn btn-ghost"
            style={{ flex: 1 }}
            onClick={onClose}
          >
            <X size={16} /> Close
          </button>
          <button
            className="btn btn-cyan"
            style={{ flex: 2 }}
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
