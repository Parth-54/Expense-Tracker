// src/components/StatCard.jsx
const StatCard = ({ icon, iconBgClass, title, value, footer, footerClass }) => (
  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
    <div className="flex justify-between items-start">
      <p className="text-sm text-gray-600">{title}</p>
      <span className={`p-2 rounded-lg ${iconBgClass}`}>{icon}</span>
    </div>
    <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
    {footer && <p className={`text-xs mt-3 ${footerClass || 'text-gray-500'}`}>{footer}</p>}
  </div>
);

export default StatCard;
