// =============================================
// DB.js — localStorage database helpers & Demo Data
// =============================================

const KEYS = {
  inventory: 'mohib_inventory',
  sales: 'mohib_sales',
  expenses: 'mohib_expenses',
  settings: 'mohib_settings',
  nextBillId: 'mohib_next_bill',
};

// 10 Realistic Fake Demo Phones for Testing All Features
export const DEMO_PHONES = [
  {
    id: 'demo-p1',
    serial: '358941094821033',
    type: 'Mobile Phone',
    model: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    ram: '12GB',
    rom: '512GB',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    color: 'Titanium Gray',
    buyingPrice: 385000,
    supplierName: 'Kashif Khan Mobiles',
    supplierCnic: '0300-9876543',
    notes: 'Complete box with original 45W adapter, 1 year official warranty',
    status: 'Available',
    buyDate: '01 Nov 2026, 03:15 PM',
    buyTimestamp: Date.now() - 6 * 24 * 60 * 60 * 1000, // 6 days ago
  },
  {
    id: 'demo-p2',
    serial: '359124095819044',
    type: 'Mobile Phone',
    model: 'Apple iPhone 15 Pro Max',
    brand: 'Apple',
    ram: '8GB',
    rom: '256GB',
    ptaStatus: 'PTA Approved',
    condition: '9/10 Used',
    color: 'Natural Titanium',
    buyingPrice: 415000,
    supplierName: 'Imran Brohi',
    supplierCnic: '0312-8877665',
    notes: 'Battery health 97%, genuine box, scratchless condition',
    status: 'Available',
    buyDate: '02 Nov 2026, 05:40 PM',
    buyTimestamp: Date.now() - 5 * 24 * 60 * 60 * 1000, // 5 days ago
  },
  {
    id: 'demo-p3',
    serial: '356891094819055',
    type: 'Mobile Phone',
    model: 'Google Pixel 8 Pro',
    brand: 'Google',
    ram: '12GB',
    rom: '128GB',
    ptaStatus: 'Non-PTA',
    condition: '9/10 Used',
    color: 'Obsidian Black',
    buyingPrice: 145000,
    supplierName: 'Tariq Aziz Quetta',
    supplierCnic: '0333-7891234',
    notes: 'Single physical SIM + eSIM active, camera test passed 10/10',
    status: 'Available',
    buyDate: '03 Nov 2026, 11:20 AM',
    buyTimestamp: Date.now() - 4 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p4',
    serial: '864512059182066',
    type: 'Mobile Phone',
    model: 'Xiaomi 14 Pro',
    brand: 'Xiaomi',
    ram: '16GB',
    rom: '512GB',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    color: 'Ceramic White',
    buyingPrice: 210000,
    supplierName: 'Bilal Butt Trading',
    supplierCnic: '0345-1234567',
    notes: 'Leica Summilux optics, 120W HyperCharge included in box',
    status: 'Available',
    buyDate: '04 Nov 2026, 02:10 PM',
    buyTimestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p5',
    serial: '863914059182077',
    type: 'Mobile Phone',
    model: 'OnePlus 12',
    brand: 'OnePlus',
    ram: '16GB',
    rom: '256GB',
    ptaStatus: 'Non-PTA',
    condition: '10/10 Box Packed',
    color: 'Silky Black',
    buyingPrice: 175000,
    supplierName: 'Noman Shah Traders',
    supplierCnic: '0315-4433221',
    notes: 'Snapdragon 8 Gen 3, Hasselblad cameras, 100W SuperVOOC',
    status: 'Available',
    buyDate: '04 Nov 2026, 06:30 PM',
    buyTimestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p6',
    serial: '354891094819088',
    type: 'Mobile Phone',
    model: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    ram: '8GB',
    rom: '256GB',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    color: 'Awesome Iceblue',
    buyingPrice: 118000,
    supplierName: 'Farooq Ahmed Distribution',
    supplierCnic: '0302-3344556',
    notes: 'Brand new pin-pack with official 1 year Samsung warranty',
    status: 'Available',
    buyDate: '05 Nov 2026, 01:15 PM',
    buyTimestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p7',
    serial: '357891094819099',
    type: 'Mobile Phone',
    model: 'Apple iPhone 13',
    brand: 'Apple',
    ram: '4GB',
    rom: '128GB',
    ptaStatus: 'JV',
    condition: '8/10 Good',
    color: 'Midnight Blue',
    buyingPrice: 98000,
    supplierName: 'Zohaib Khan',
    supplierCnic: '0311-2233445',
    notes: 'JV locked, Wi-Fi working fine, Battery health 88%',
    status: 'Available',
    buyDate: '05 Nov 2026, 04:50 PM',
    buyTimestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p8',
    serial: '869412059182011',
    type: 'Mobile Phone',
    model: 'Vivo V30 5G',
    brand: 'Vivo',
    ram: '12GB',
    rom: '256GB',
    ptaStatus: 'PTA Approved',
    condition: '9/10 Used',
    color: 'Waving Aqua',
    buyingPrice: 105000,
    supplierName: 'Asim Raza Mobiles',
    supplierCnic: '0321-9988776',
    notes: 'Aura light portrait, clean condition with original charger',
    status: 'Available',
    buyDate: '06 Nov 2026, 12:00 PM',
    buyTimestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p9',
    serial: '862914059182022',
    type: 'Mobile Phone',
    model: 'Oppo Reno 11 5G',
    brand: 'Oppo',
    ram: '8GB',
    rom: '256GB',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    color: 'Wave Green',
    buyingPrice: 89000,
    supplierName: 'Usman Ghani Store',
    supplierCnic: '0340-5566778',
    notes: 'Brand new box pack, 67W fast charging supported',
    status: 'Available',
    buyDate: '06 Nov 2026, 04:30 PM',
    buyTimestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'demo-p10',
    serial: '352891094819033',
    type: 'Mobile Phone',
    model: 'Infinix Note 40 Pro',
    brand: 'Infinix',
    ram: '12GB',
    rom: '256GB',
    ptaStatus: 'PTA Approved',
    condition: '10/10 Box Packed',
    color: 'Vintage Green',
    buyingPrice: 62000,
    supplierName: 'Salman Kakar',
    supplierCnic: '0316-6829982',
    notes: '70W All-Round FastCharge + 20W Wireless MagCharge complete box',
    status: 'Available',
    buyDate: '07 Nov 2026, 10:15 AM',
    buyTimestamp: Date.now() - 4 * 60 * 60 * 1000, // 4 hours ago
  },
];

export function loadDB() {
  const storedInventory = JSON.parse(localStorage.getItem(KEYS.inventory));

  // If inventory is empty or null, seed with the 10 demo phones!
  const inventory = (storedInventory && storedInventory.length > 0)
    ? storedInventory
    : DEMO_PHONES;

  // Persist demo phones if first time loading
  if (!storedInventory || storedInventory.length === 0) {
    try {
      localStorage.setItem(KEYS.inventory, JSON.stringify(DEMO_PHONES));
    } catch (e) {}
  }

  return {
    inventory,
    sales: JSON.parse(localStorage.getItem(KEYS.sales)) || [],
    expenses: JSON.parse(localStorage.getItem(KEYS.expenses)) || [],
    settings: JSON.parse(localStorage.getItem(KEYS.settings)) || {
      shopName: 'Mohib Shop',
      ownerName: 'Muheeb Kakar',
      phone: '03166829982',
      address: 'Main Market, Quetta',
      currency: 'Rs.',
    },
    nextBillId: parseInt(localStorage.getItem(KEYS.nextBillId)) || 1001,
  };
}

export function saveDB(db) {
  try {
    localStorage.setItem(KEYS.inventory, JSON.stringify(db.inventory));
    localStorage.setItem(KEYS.sales, JSON.stringify(db.sales));
    localStorage.setItem(KEYS.expenses, JSON.stringify(db.expenses));
    localStorage.setItem(KEYS.settings, JSON.stringify(db.settings));
    localStorage.setItem(KEYS.nextBillId, db.nextBillId.toString());
    return true;
  } catch (e) {
    alert('⚠️ Storage full! Please export & clear old records.');
    return false;
  }
}

export function exportBackup(db) {
  const data = JSON.stringify(db, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mohib_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackup(file, onSuccess, onError) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.inventory || !data.sales) throw new Error('Invalid backup format');
      onSuccess(data);
    } catch (err) {
      onError('Invalid backup file. Please use a valid Mohib backup JSON.');
    }
  };
  reader.readAsText(file);
}

// =============================================
// UTILITY HELPERS
// =============================================

export const fmtPKR = (amt, currency = 'Rs.') =>
  `${currency} ${Number(amt || 0).toLocaleString('en-PK')}`;

export const getTimestamp = () => {
  const d = new Date();
  return d.toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getToday = () => new Date().toISOString().slice(0, 10);

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });

export const ptaBadgeClass = (status) => {
  if (status === 'PTA Approved') return 'badge-green';
  if (['Non-PTA', 'JV', 'Bypass', 'Punch'].includes(status)) return 'badge-red';
  return 'badge-gray';
};

export const conditionBadgeClass = (c) => {
  if (c?.includes('10/10')) return 'badge-green';
  if (c?.includes('9/10')) return 'badge-teal';
  return 'badge-yellow';
};

export const uid = () => Math.random().toString(36).slice(2, 10);
