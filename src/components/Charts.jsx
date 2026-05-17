import {

  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,

} from 'recharts'

export default function Charts({ data }) {

  return (

    <div className="bg-white rounded-3xl shadow p-6 h-[450px]">

      {/* HEADER */}
      <div className="mb-6">

        <h2 className="text-2xl font-bold text-slate-800">
          HC Trend Analytics
        </h2>

        <p className="text-slate-500 mt-1">
          Monthly HC vs Attrition Trend
        </p>

      </div>

      {/* CHART */}
      <ResponsiveContainer width="100%" height="100%">

        <LineChart data={data}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="month" />

          <YAxis />

          <Tooltip />

          <Legend />

          {/* HC */}
          <Line
            type="monotone"
            dataKey="hc"
            stroke="#2563eb"
            strokeWidth={4}
          />

          {/* ATTRITION */}
          <Line
            type="monotone"
            dataKey="attrition"
            stroke="#dc2626"
            strokeWidth={4}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>
  )
}