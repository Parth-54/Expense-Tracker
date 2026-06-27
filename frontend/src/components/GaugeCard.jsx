// src/components/GaugeCard.jsx
// Renders the half-donut gauge used for the Income / Spent / Savings cards
// on the dashboard, built with plain SVG so it needs no extra chart deps.
import { formatShortCurrency } from '../utils/finance';

const RADIUS = 80;
const STROKE = 16;
const CIRCUMFERENCE = Math.PI * RADIUS; // half circle

const GaugeCard = ({ label, value, pct, colorStart, colorEnd, textClass, subtitle }) => {
  const safePct = Math.min(100, Math.max(0, pct || 0));
  const dashOffset = CIRCUMFERENCE - (safePct / 100) * CIRCUMFERENCE;
  const gradientId = `gauge-gradient-${label}`;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center">
      <h3 className={`text-lg font-bold mb-2 ${textClass}`}>{label}</h3>
      <svg viewBox="0 0 200 110" className="w-full max-w-[220px]">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorStart} />
            <stop offset="100%" stopColor={colorEnd} />
          </linearGradient>
        </defs>
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="text-center -mt-6">
        <p className="text-2xl font-bold text-gray-800">{formatShortCurrency(value)}</p>
        <p className="text-sm text-gray-500">{Math.round(safePct)}%</p>
      </div>
      <p className="text-xs text-gray-400 mt-3">{subtitle || 'This Month data'}</p>
    </div>
  );
};

export default GaugeCard;
