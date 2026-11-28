import { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Camera,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Package,
  Smartphone,
  CreditCard,
  X,
  CheckCircle2,
} from 'lucide-react';
import { getTimestamp, fmtPKR, toBase64, uid } from '../db';

const DEFAULT_ACCESSORIES = [
  { name: 'Samsung 25W Charger', cost: 1800, price: 3500 },
  { name: '9D Glass Protector', cost: 150, price: 500 },
  { name: 'Silicon Back Cover', cost: 350, price: 1000 },
  { name: 'Type-C Handsfree', cost: 450, price: 1200 },
];

export default function Sell({ db, updateDB, showToast, setInvoice }) {
  const { inventory, settings } = db;
  const { currency } = settings;

  const availablePhones = useMemo(
    () => inventory.filter((p) => p.status === 'Available'),
    [inventory]
  );

  const [cartItems, setCartItems] = useState([]);

  // Trade-in
  const [hasTradeIn, setHasTradeIn] = useState(false);
  const [tradeInModel, setTradeInModel] = useState('');
  const [tradeInImei, setTradeInImei] = useState('');
  const [tradeInValue, setTradeInValue] = useState('');

  // Buyer Info & Photos
  const [buyerName, setBuyerName] = useState('Walk-in');
  const [buyerPhone, setBuyerPhone] = useState('Walk-in');
  const [buyerCnicNumber, setBuyerCnicNumber] = useState('');
  const [buyerCnicPic, setBuyerCnicPic] = useState(null);
  const [buyerCnicPreview, setBuyerCnicPreview] = useState(null);

  const [soldPhonePic, setSoldPhonePic] = useState(null);
  const [soldPhonePreview, setSoldPhonePreview] = useState(null);

  // UI state
  const [moreDetailsOpen, setMoreDetailsOpen] = useState(false);
  const [showStockPicker, setShowStockPicker] = useState(false);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [stockSearch, setStockSearch] = useState('');

  const handlePhotoUpload = async (file, setPic, setPreview) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast('Image too large! Maximum 8MB.', 'danger');
      return;
    }
    const b64 = await toBase64(file);
    setPic(b64);
    setPreview(URL.createObjectURL(file));
  };

  const addPhoneToCart = (phone) => {
    if (cartItems.some((item) => item.type === 'phone' && item.serial === phone.serial)) {
      showToast('Device already added to cart!', 'warning');
      return;
    }
    const daysInStock = phone.buyTimestamp
      ? Math.max(1, Math.floor((Date.now() - phone.buyTimestamp) / (1000 * 60 * 60 * 24)))
      : 7;

    const cartPhone = {
      cartId: uid(),
      type: 'phone',
      serial: phone.serial,
      model: phone.model,
      brand: phone.model.split(' ')[0] || 'Phone',
      ram: phone.ram,
      rom: phone.rom,
      ptaStatus: phone.ptaStatus || 'PTA Approved',
      condition: phone.condition || 'Used',
      costPrice: phone.buyingPrice,
      salePrice: phone.buyingPrice * 1.15,
      daysInStock,
      originalPhone: phone,
    };

    setCartItems((prev) => [...prev, cartPhone]);
    setShowStockPicker(false);
    showToast(`Added ${phone.model}`);
  };

  const addAccessoryToCart = (acc) => {
    const existing = cartItems.find((i) => i.type === 'accessory' && i.name === acc.name);
    if (existing) {
      setCartItems((prev) =>
        prev.map((i) => (i.cartId === existing.cartId ? { ...i, qty: i.qty + 1 } : i))
      );
    } else {
      setCartItems((prev) => [
        ...prev,
        {
          cartId: uid(),
          type: 'accessory',
          name: acc.name,
          sku: `ACC-${Math.floor(1000 + Math.random() * 9000)}`,
          costPrice: acc.cost,
          salePrice: acc.price,
          qty: 1,
        },
      ]);
    }
  };

  const updateItemPrice = (cartId, newPrice) => {
    const val = parseFloat(newPrice) || 0;
    setCartItems((prev) =>
      prev.map((i) => (i.cartId === cartId ? { ...i, salePrice: val } : i))
    );
  };

  const updateAccessoryQty = (cartId, delta) => {
    setCartItems((prev) =>
      prev
        .map((i) => {
          if (i.cartId === cartId) {
            const nextQty = i.qty + delta;
            return nextQty > 0 ? { ...i, qty: nextQty } : null;
          }
          return i;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (cartId) => {
    setCartItems((prev) => prev.filter((i) => i.cartId !== cartId));
  };

  const grossTotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const price = item.salePrice || 0;
      const qty = item.qty || 1;
      return sum + price * qty;
    }, 0);
  }, [cartItems]);

  const tradeInDeduction = parseFloat(tradeInValue) || 0;
  const netTotal = Math.max(0, grossTotal - tradeInDeduction);

  const totalCost = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const cost = item.costPrice || 0;
      const qty = item.qty || 1;
      return sum + cost * qty;
    }, 0);
  }, [cartItems]);

  const estimatedProfit = grossTotal - totalCost;

  const handleCompleteSale = () => {
    if (cartItems.length === 0) {
      showToast('Cart is empty!', 'danger');
      return;
    }

    const soldPhones = cartItems.filter((i) => i.type === 'phone');

    updateDB((prev) => {
      const billId = prev.nextBillId;
      const soldSerials = soldPhones.map((p) => p.serial);

      let updatedInventory = prev.inventory.map((p) =>
        soldSerials.includes(p.serial) ? { ...p, status: 'Sold' } : p
      );

      if (hasTradeIn && tradeInModel.trim() && tradeInDeduction > 0) {
        const tradeInRecord = {
          id: uid(),
          serial: tradeInImei.trim() || `TRADE-${Date.now().toString().slice(-6)}`,
          type: 'Mobile Phone',
          model: tradeInModel.trim(),
          condition: 'Customer Trade-in',
          ptaStatus: 'Trade-in',
          buyingPrice: tradeInDeduction,
          supplierName: buyerName || 'Customer Trade-in',
          supplierCnic: buyerCnicNumber || buyerPhone,
          status: 'Available',
          buyDate: getTimestamp(),
          buyTimestamp: Date.now(),
          notes: `Exchanged in Bill #${billId}`,
        };
        updatedInventory.push(tradeInRecord);
      }

      const mainPhone = soldPhones[0] || {};
      const saleRecord = {
        billId,
        items: cartItems,
        serial: soldPhones.map((p) => p.serial).join(', ') || 'N/A',
        model: cartItems.map((i) => `${i.model || i.name} (${i.qty || 1}x)`).join(' + '),
        type: mainPhone.type || 'Accessories',
        ram: mainPhone.ram || '',
        rom: mainPhone.rom || '',
        ptaStatus: mainPhone.ptaStatus || '',
        condition: mainPhone.condition || '',
        costPrice: totalCost,
        salePrice: netTotal,
        profit: estimatedProfit,
        paymentMode,
        customerName: buyerName.trim() || 'Walk-in Customer',
        customerPhone: buyerPhone.trim() || 'Walk-in',
        customerCnicNumber: buyerCnicNumber.trim(),
        buyerCnicPic,
        soldPhonePic,
        tradeIn: hasTradeIn ? { model: tradeInModel, value: tradeInDeduction } : null,
        sellDate: getTimestamp(),
        timestamp: Date.now(),
      };

      setInvoice(saleRecord);

      return {
        ...prev,
        inventory: updatedInventory,
        sales: [...prev.sales, saleRecord],
        nextBillId: billId + 1,
      };
    });

    showToast(`Sale #${db.nextBillId} complete!`);
    setCartItems([]);
    setHasTradeIn(false);
    setTradeInModel('');
    setTradeInImei('');
    setTradeInValue('');
    setBuyerName('Walk-in');
    setBuyerPhone('Walk-in');
    setBuyerCnicNumber('');
    setBuyerCnicPic(null);
    setBuyerCnicPreview(null);
    setSoldPhonePic(null);
    setSoldPhonePreview(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Subheader: Cart Title + Badge + Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag size={18} color="var(--primary)" />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Cart</h2>
          <span
            style={{
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '1px 6px',
              borderRadius: 12,
            }}
          >
            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="btn btn-primary"
            style={{ padding: '5px 12px', fontSize: '0.75rem', borderRadius: 20 }}
            onClick={() => setShowStockPicker(true)}
          >
            <Plus size={13} /> Select Phone
          </button>
          {cartItems.length > 0 && (
            <button
              onClick={() => setCartItems([])}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                fontWeight: 700,
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {cartItems.length === 0 && (
        <div
          className="card"
          style={{
            padding: '24px 16px',
            textAlign: 'center',
            background: 'var(--bg-card)',
            border: '1.5px dashed var(--border)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px',
            }}
          >
            <Smartphone size={22} />
          </div>
          <h3 style={{ fontSize: '0.92rem', marginBottom: 4 }}>Cart is empty</h3>
          <p className="text-muted text-xs" style={{ marginBottom: 12 }}>
            Choose a phone from stock or quick-add accessories below.
          </p>
          <button
            className="btn btn-primary"
            style={{ padding: '8px 18px', borderRadius: 20, fontSize: '0.78rem' }}
            onClick={() => setShowStockPicker(true)}
          >
            <Plus size={14} /> Select from Stock ({availablePhones.length})
          </button>
        </div>
      )}

      {/* Cart Items List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {cartItems.map((item) => {
          if (item.type === 'phone') {
            const itemProfit = item.salePrice - item.costPrice;
            const brandInitial = (item.brand || 'S').charAt(0).toUpperCase();

            return (
              <div
                key={item.cartId}
                className="card"
                style={{
                  padding: '12px 14px',
                  background: 'var(--bg-card)',
                }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
                  {/* Brand Avatar */}
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: 'var(--primary)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {brandInitial}
                  </div>

                  {/* Title & Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.2 }}>
                      {item.model} {item.ram && `${item.ram}/`}{item.rom}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      IMEI ...{item.serial.slice(-4)} · {item.daysInStock}d in stock
                    </div>
                    {/* Tags */}
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                      <span className="pill-badge badge-used">{item.condition}</span>
                      <span className="pill-badge badge-pta">{item.ptaStatus}</span>
                      <span className="pill-badge badge-grade">Grade A</span>
                    </div>
                  </div>

                  {/* Trash Icon */}
                  <button
                    className="btn-icon"
                    onClick={() => removeFromCart(item.cartId)}
                    title="Remove item"
                    style={{ color: 'var(--text-muted)', padding: 3 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {/* Price Input Box */}
                <div className="price-input-box" style={{ marginBottom: 4 }}>
                  <span className="currency-tag">Rs</span>
                  <input
                    type="number"
                    value={item.salePrice}
                    onChange={(e) => updateItemPrice(item.cartId, e.target.value)}
                  />
                </div>

                {/* Helper row */}
                <div className="flex justify-between items-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span>Cost: <strong>{fmtPKR(item.costPrice, currency)}</strong></span>
                  <span style={{ color: itemProfit >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
                    Profit: {itemProfit >= 0 ? '+' : ''}{fmtPKR(itemProfit, currency)}
                  </span>
                </div>
              </div>
            );
          } else {
            return (
              <div
                key={item.cartId}
                className="card"
                style={{
                  padding: '12px 14px',
                  background: 'var(--bg-card)',
                }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Package size={17} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {item.sku}
                    </div>
                  </div>

                  <button
                    className="btn-icon"
                    onClick={() => removeFromCart(item.cartId)}
                    style={{ color: 'var(--text-muted)', padding: 3 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div className="qty-stepper">
                    <button type="button" onClick={() => updateAccessoryQty(item.cartId, -1)}>
                      <Minus size={12} />
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => updateAccessoryQty(item.cartId, 1)}>
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="price-input-box" style={{ flex: 1 }}>
                    <span className="currency-tag">Rs</span>
                    <input
                      type="number"
                      value={item.salePrice}
                      onChange={(e) => updateItemPrice(item.cartId, e.target.value)}
                    />
                  </div>
                </div>
              </div>
            );
          }
        })}
      </div>

      {/* Customer's Old Phone Exchange (Trade-In) */}
      <div>
        {!hasTradeIn ? (
          <button
            type="button"
            className="btn-exchange"
            onClick={() => setHasTradeIn(true)}
          >
            <RotateCcw size={14} />
            <span>Customer’s old phone (Trade-in Exchange)</span>
          </button>
        ) : (
          <div
            className="card"
            style={{
              padding: '12px',
              border: '1px dashed var(--accent)',
              background: 'var(--accent-soft)',
            }}
          >
            <div className="flex justify-between items-center" style={{ marginBottom: 8 }}>
              <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.8rem' }}>
                ⇄ Trade-in Device
              </span>
              <button
                className="btn-icon"
                onClick={() => {
                  setHasTradeIn(false);
                  setTradeInValue('');
                }}
                style={{ padding: 2 }}
              >
                <X size={14} />
              </button>
            </div>
            <div className="grid-3" style={{ gap: 8 }}>
              <input
                placeholder="Model (e.g. Vivo V20)"
                value={tradeInModel}
                onChange={(e) => setTradeInModel(e.target.value)}
              />
              <input
                placeholder="IMEI Number"
                value={tradeInImei}
                onChange={(e) => setTradeInImei(e.target.value)}
              />
              <input
                type="number"
                placeholder="Trade Value (Rs)"
                value={tradeInValue}
                onChange={(e) => setTradeInValue(e.target.value)}
                style={{ fontWeight: 700 }}
              />
            </div>
            {tradeInDeduction > 0 && (
              <div className="text-xs" style={{ color: 'var(--primary)', marginTop: 6, fontWeight: 700 }}>
                ✓ {fmtPKR(tradeInDeduction, currency)} deducted from bill
              </div>
            )}
          </div>
        )}
      </div>

      {/* Total Card */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-card)',
        }}
      >
        <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>Total</span>
        <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--primary)', letterSpacing: '-0.3px' }}>
          {fmtPKR(netTotal, currency)}
        </span>
      </div>

      {/* Expandable "More details" with Buyer CNIC and Sold Phone Photos */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <button
          type="button"
          onClick={() => setMoreDetailsOpen(!moreDetailsOpen)}
          style={{
            width: '100%',
            padding: '11px 14px',
            background: 'var(--bg-card)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-main)' }}>
              More details & Buyer Photos
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {paymentMode} · {buyerName} · {buyerCnicPic ? 'CNIC ✓' : 'No CNIC'} · {soldPhonePic ? 'Phone Pic ✓' : 'No Pic'}
            </div>
          </div>
          {moreDetailsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {moreDetailsOpen && (
          <div style={{ padding: '0 14px 14px', borderTop: '1px solid var(--border-light)' }}>
            <div className="grid-2" style={{ gap: 8, marginTop: 10 }}>
              <div className="input-group">
                <label>Buyer Name</label>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Bilal Ahmed"
                />
              </div>
              <div className="input-group">
                <label>Buyer Phone</label>
                <input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="e.g. 0312-3456789"
                />
              </div>
            </div>

            <div className="input-group" style={{ marginTop: 8 }}>
              <label>Buyer CNIC Number</label>
              <input
                value={buyerCnicNumber}
                onChange={(e) => setBuyerCnicNumber(e.target.value)}
                placeholder="e.g. 54400-1234567-1"
              />
            </div>

            {/* CNIC and Phone Photos (100% OPTIONAL) */}
            <div
              style={{
                marginTop: 12,
                padding: '10px',
                background: 'var(--bg-subtle)',
                borderRadius: 8,
                border: '1px solid var(--border)',
              }}
            >
              <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 800, fontSize: '0.75rem', color: 'var(--primary)' }}>
                  📸 Security Proofs (Optional)
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Skip if not needed
                </span>
              </div>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                Upload photos only if customer provides verification. Not required to complete sale.
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                {/* Buyer CNIC (Optional) */}
                <div>
                  <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-soft)', display: 'block', marginBottom: 4 }}>
                    BUYER CNIC PIC (OPTIONAL)
                  </label>
                  {!buyerCnicPreview ? (
                    <label
                      style={{
                        height: 75,
                        border: '1.5px dashed var(--border)',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        background: 'var(--bg-card)',
                      }}
                    >
                      <Camera size={18} color="var(--primary)" />
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
                        Upload CNIC (Optional)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => handlePhotoUpload(e.target.files[0], setBuyerCnicPic, setBuyerCnicPreview)}
                        style={{ display: 'none' }}
                      />
                    </label>
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <img
                        src={buyerCnicPreview}
                        alt="Buyer CNIC"
                        style={{ width: '100%', height: 75, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                      />
                      <button
                        type="button"
                        onClick={() => { setBuyerCnicPic(null); setBuyerCnicPreview(null); }}
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          background: 'rgba(198,40,40,0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: 20,
                          height: 20,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Sold Phone (Optional) */}
                <div>
                  <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-soft)', display: 'block', marginBottom: 4 }}>
                    SOLD PHONE PIC (OPTIONAL)
                  </label>
                  {!soldPhonePreview ? (
                    <label
                      style={{
                        height: 75,
                        border: '1.5px dashed var(--border)',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        background: 'var(--bg-card)',
                      }}
                    >
                      <Smartphone size={18} color="var(--accent)" />
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>
                        Upload Phone (Optional)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => handlePhotoUpload(e.target.files[0], setSoldPhonePic, setSoldPhonePreview)}
                        style={{ display: 'none' }}
                      />
                    </label>
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <img
                        src={soldPhonePreview}
                        alt="Sold Phone"
                        style={{ width: '100%', height: 75, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                      />
                      <button
                        type="button"
                        onClick={() => { setSoldPhonePic(null); setSoldPhonePreview(null); }}
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          background: 'rgba(198,40,40,0.9)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: 20,
                          height: 20,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QUICK ADD · ACCESSORIES */}
      <div>
        <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 }}>
          QUICK ADD · ACCESSORIES
        </div>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {DEFAULT_ACCESSORIES.map((acc) => (
            <button
              key={acc.name}
              type="button"
              className="quick-add-pill"
              onClick={() => addAccessoryToCart(acc)}
            >
              <Plus size={11} />
              <span>{acc.name} ({fmtPKR(acc.price, currency)})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sticky Bottom Action Checkout Bar */}
      <div className="sticky-pos-bar">
        <button
          type="button"
          className="payment-selector-btn"
          onClick={() => setShowPaymentPicker(true)}
        >
          <CreditCard size={15} color="var(--primary)" />
          <span>{paymentMode}</span>
          <ChevronUp size={13} />
        </button>

        <button
          type="button"
          className="btn-checkout"
          onClick={handleCompleteSale}
          disabled={cartItems.length === 0}
        >
          <span className="main-text">Complete sale</span>
          <span className="sub-text">
            {paymentMode} {fmtPKR(netTotal, currency)}
          </span>
        </button>
      </div>

      {/* Modal: Select Phone */}
      {showStockPicker && (
        <div className="modal-bg" onClick={() => setShowStockPicker(false)}>
          <div className="modal-box" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 style={{ fontSize: '0.92rem' }}>Select Available Phone</h3>
              <button className="btn-icon" onClick={() => setShowStockPicker(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: 12 }}>
              <input
                placeholder="Search model, IMEI..."
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                style={{ marginBottom: 10 }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
                {availablePhones
                  .filter((p) =>
                    !stockSearch.trim() ||
                    p.model.toLowerCase().includes(stockSearch.toLowerCase()) ||
                    p.serial.toLowerCase().includes(stockSearch.toLowerCase())
                  )
                  .map((phone) => (
                    <div
                      key={phone.serial}
                      onClick={() => addPhoneToCart(phone)}
                      style={{
                        padding: '9px 12px',
                        background: 'var(--bg-subtle)',
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{phone.model}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          IMEI: {phone.serial} · {phone.ram}/{phone.rom}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.85rem' }}>
                          {fmtPKR(phone.buyingPrice, currency)}
                        </div>
                        <span className="pill-badge badge-pta">Available</span>
                      </div>
                    </div>
                  ))}
                {availablePhones.length === 0 && (
                  <div className="text-center text-muted text-xs" style={{ padding: 20 }}>
                    No phones in stock. Add stock in Stock tab!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Payment Mode Picker */}
      {showPaymentPicker && (
        <div className="modal-bg" onClick={() => setShowPaymentPicker(false)}>
          <div className="modal-box" style={{ maxWidth: 320 }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 style={{ fontSize: '0.88rem' }}>Payment Method</h3>
              <button className="btn-icon" onClick={() => setShowPaymentPicker(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['Cash', 'Easypaisa', 'JazzCash', 'Bank Transfer', 'Credit / Udhaar'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setPaymentMode(mode);
                    setShowPaymentPicker(false);
                  }}
                  className="btn btn-ghost"
                  style={{
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderColor: paymentMode === mode ? 'var(--primary)' : 'var(--border)',
                    background: paymentMode === mode ? 'var(--primary-soft)' : 'var(--bg-card)',
                    color: paymentMode === mode ? 'var(--primary)' : 'var(--text-main)',
                    fontWeight: 700,
                  }}
                >
                  <span>{mode}</span>
                  {paymentMode === mode && <CheckCircle2 size={14} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
