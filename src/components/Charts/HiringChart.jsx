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

export default function HiringChart({
  data,
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5">
      <h2 className="text-xl font-semibold mb-5">
        Hiring Trend
      </h2>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="period_month" />

          <YAxis />

          <Tooltip />

          <Legend />

          <Bar
            dataKey="new_hire_contract"
            name="New Hire Contract"
            fill="#2563eb"
          />

          <Bar
            dataKey="new_hire_dw"
            name="New Hire DW"
            fill="#16a34a"
          />

          <Bar
            dataKey="new_hire_mutation"
            name="New Hire Mutation"
            fill="#9333ea"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}