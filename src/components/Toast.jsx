import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ICONS = {
  success: CheckCircle,
  danger: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export default function Toast({ msg, type = 'success' }) {
  const Icon = ICONS[type] || Info;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 90,
        right: 20,
        background: type === 'success' ? '#10b981' : type === 'danger' ? '#f43f5e' : type === 'warning' ? '#f59e0b' : '#3b82f6',
        color: '#fff',
        padding: '12px 18px',
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontWeight: 600,
        fontSize: '0.9rem',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        zIndex: 9999,
        maxWidth: 360,
        animation: 'slideUp 0.3s ease',
      }}
    >
      <Icon size={18} />
      {msg}
    </div>
  );
}
