// src/components/EmptyState.jsx
const EmptyState = ({ icon, iconBgClass, text, subtext }) => (
  <div className="text-center py-8">
    <div
      className={`w-16 h-16 mx-auto mb-4 rounded-full ${iconBgClass} flex items-center justify-center`}
    >
      {icon}
    </div>
    <p className="text-gray-600 font-medium">{text}</p>
    {subtext && <p className="text-sm text-gray-500 mt-2">{subtext}</p>}
  </div>
);

export default EmptyState;
