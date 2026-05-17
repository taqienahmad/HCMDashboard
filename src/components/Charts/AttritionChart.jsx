import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function AttritionChart({
  data,
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5">
      <h2 className="text-xl font-semibold mb-5">
        Attrition Breakdown
      </h2>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="period_month" />

          <YAxis />

          <Tooltip />

          <Legend />

        <Bar
        dataKey="internal_attrition"
        fill="#f59e0b"
        name="Internal Attrition"
        />

        <Bar
        dataKey="external_attrition"
        fill="#ef4444"
        name="External Attrition"
        />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}