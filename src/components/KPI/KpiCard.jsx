export default function KpiCard({
  title,
  value,
  subtitle,
}) {
  return (
    <div className="bg-white rounded-2xl shadow border border-gray-100 p-5">
      <div className="text-sm text-gray-500 mb-2">
        {title}
      </div>

      <div className="text-3xl font-bold text-gray-800">
        {value}
      </div>

      {subtitle && (
        <div className="text-xs text-gray-400 mt-2">
          {subtitle}
        </div>
      )}
    </div>
  );
}