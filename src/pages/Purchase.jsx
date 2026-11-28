import { useState } from 'react';
import { Plus, Upload, Image, AlertCircle, ShoppingCart } from 'lucide-react';
import { getTimestamp, toBase64, uid, fmtPKR } from '../db';

const DEVICE_TYPES = ['Mobile Phone', 'Laptop', 'Tablet', 'Smartwatch', 'Accessory'];
const PTA_STATUSES = ['PTA Approved', 'Non-PTA', 'Punch', 'JV', 'Bypass', 'N/A'];
const CONDITIONS = ['10/10 Box Packed', '9/10 Used', '8/10 Good', 'Rough / Repaired'];

export default function Purchase({ db, updateDB, showToast }) {
  const { inventory, settings } = db;
  const { currency } = settings;

  const [form, setForm] = useState({
    supplierName: '',
    supplierCnic: '',
    type: 'Mobile Phone',
    model: '',
    serial: '',
    ram: '',
    rom: '',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    buyingPrice: '',
    color: '',
    notes: '',
  });
  const [devPic, setDevPic] = useState(null);
  const [cnicPic, setCnicPic] = useState(null);
  const [devPreview, setDevPreview] = useState(null);
  const [cnicPreview, setCnicPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleImg = async (file, setter, previewSetter) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image too large! Max 5MB.', 'danger');
      return;
    }
    const b64 = await toBase64(file);
    setter(b64);
    previewSetter(URL.createObjectURL(file));
  };

  const validate = () => {
    const e = {};
    if (!form.supplierName.trim()) e.supplierName = 'Required';
    if (!form.supplierCnic.trim()) e.supplierCnic = 'Required';
    if (!form.model.trim()) e.model = 'Required';
    if (!form.serial.trim()) e.serial = 'Required';
    if (!form.buyingPrice || isNaN(Number(form.buyingPrice)) || Number(form.buyingPrice) <= 0)
      e.buyingPrice = 'Enter valid price';
    if (inventory.some((p) => p.serial === form.serial.trim()))
      e.serial = 'Serial/IMEI exists in vault!';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const record = {
      id: uid(),
      serial: form.serial.trim(),
      type: form.type,
      model: form.model.trim(),
      ram: form.ram.trim(),
      rom: form.rom.trim(),
      ptaStatus: form.ptaStatus,
      condition: form.condition,
      color: form.color.trim(),
      notes: form.notes.trim(),
      buyingPrice: parseFloat(form.buyingPrice),
      supplierName: form.supplierName.trim(),
      supplierCnic: form.supplierCnic.trim(),
      devPicData: devPic,
      cnicPicData: cnicPic,
      status: 'Available',
      buyDate: getTimestamp(),
      buyTimestamp: Date.now(),
    };

    updateDB((prev) => ({ ...prev, inventory: [...prev.inventory, record] }));
    showToast(`Added ${record.model} to stock!`);

    setForm({
      supplierName: '',
      supplierCnic: '',
      type: 'Mobile Phone',
      model: '',
      serial: '',
      ram: '',
      rom: '',
      ptaStatus: 'PTA Approved',
      condition: '10/10 Box Packed',
      buyingPrice: '',
      color: '',
      notes: '',
    });
    setDevPic(null);
    setCnicPic(null);
    setDevPreview(null);
    setCnicPreview(null);
    setErrors({});
    setLoading(false);
  };

  const F = ({ name, label, type = 'text', placeholder, children, required }) => (
    <div className="input-group">
      <label>
        {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
      </label>
      {children || (
        <input
          type={type}
          value={form[name]}
          placeholder={placeholder}
          onChange={(e) => {
            setForm({ ...form, [name]: e.target.value });
            if (errors[name]) setErrors({ ...errors, [name]: null });
          }}
          style={errors[name] ? { borderColor: 'var(--danger)' } : {}}
        />
      )}
      {errors[name] && (
        <div className="flex items-center gap-1 text-xs text-danger" style={{ marginTop: 2 }}>
          <AlertCircle size={11} /> {errors[name]}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <h1 style={{ fontSize: '1.15rem' }}>Add New Stock</h1>
        <p className="text-soft text-xs" style={{ marginTop: 2 }}>
          Intake mobile phone or laptop to inventory
        </p>
      </div>

      {/* Main Intake Form */}
      <form className="card card-body" onSubmit={handleSubmit}>
        {/* Supplier / Seller Section */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: 8,
            padding: '7px 10px',
            marginBottom: 10,
            fontSize: '0.72rem',
            color: 'var(--primary)',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: 0.4,
          }}
        >
          1. Seller / Supplier Info
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <F name="supplierName" label="Seller Name" placeholder="e.g. Ali Khan" required />
          <F name="supplierCnic" label="CNIC / Phone" placeholder="e.g. 0300-1234567" required />
        </div>

        {/* Device Info */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: 8,
            padding: '7px 10px',
            marginBottom: 10,
            fontSize: '0.72rem',
            color: 'var(--primary)',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: 0.4,
          }}
        >
          2. Device Specifications
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <F name="type" label="Device Type" required>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {DEVICE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </F>
          <F name="model" label="Brand & Model" placeholder="e.g. Samsung S23 Ultra" required />
        </div>

        <div className="grid-3" style={{ marginBottom: 10 }}>
          <F name="serial" label="IMEI / Serial" placeholder="IMEI number" required />
          <F name="ram" label="RAM" placeholder="e.g. 12GB" />
          <F name="rom" label="Storage" placeholder="e.g. 256GB" />
        </div>

        <div className="grid-3" style={{ marginBottom: 10 }}>
          <F name="ptaStatus" label="PTA Status" required>
            <select value={form.ptaStatus} onChange={(e) => setForm({ ...form, ptaStatus: e.target.value })}>
              {PTA_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </F>
          <F name="condition" label="Condition" required>
            <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </F>
          <F name="buyingPrice" label={`Cost Price (${currency})`} type="number" placeholder="e.g. 185000" required />
        </div>

        {/* Photos (Optional) */}
        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="input-group">
            <label>Device Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImg(e.target.files[0], setDevPic, setDevPreview)}
            />
            {devPreview && (
              <img
                src={devPreview}
                alt=""
                style={{ marginTop: 4, height: 65, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }}
              />
            )}
          </div>
          <div className="input-group">
            <label>Seller CNIC Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImg(e.target.files[0], setCnicPic, setCnicPreview)}
            />
            {cnicPreview && (
              <img
                src={cnicPreview}
                alt=""
                style={{ marginTop: 4, height: 65, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }}
              />
            )}
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          <Plus size={15} />
          {loading ? 'Adding...' : 'Add to Stock Vault'}
        </button>
      </form>

      {/* Stock Summary Pill Box */}
      <div className="card card-body" style={{ padding: '12px' }}>
        <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>
          Current Stock: <strong>{inventory.filter((p) => p.status === 'Available').length} devices</strong>
        </div>
        <div className="flex justify-between text-xs text-soft">
          <span>Mobiles: {inventory.filter((p) => p.status === 'Available' && p.type === 'Mobile Phone').length}</span>
          <span>Laptops: {inventory.filter((p) => p.status === 'Available' && p.type === 'Laptop').length}</span>
          <span>Total Value: <strong>{fmtPKR(inventory.filter((p) => p.status === 'Available').reduce((s, p) => s + p.buyingPrice, 0), currency)}</strong></span>
        </div>
      </div>
    </div>
  );
}
