export default function HCDetailTable({
  data,
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 overflow-auto">
      <h2 className="text-xl font-semibold mb-5">
        Monthly Detail
      </h2>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-3">Month</th>

            <th className="p-3">
              Starting HC
            </th>

            <th className="p-3">
              Internal Attrition
            </th>

<th className="p-3">
  External Attrition
</th>

<th className="p-3">
  Hiring
</th>

            <th className="p-3">
              Ending HC
            </th>

            <th className="p-3">
              Attrition %
            </th>
          </tr>
        </thead>

        <tbody>
          {data.map((item, index) => (
            <tr
              key={index}
              className="border-t"
            >
              <td className="p-3">
                {item.period_month}
              </td>

              <td className="p-3">
                {item.starting_hc}
              </td>

              <td className="p-3">
                {item.internal_attrition}
              </td>

<td className="p-3">
  {
    Number(item.total_attrition || 0)
    -
    Number(item.internal_attrition || 0)
  }
</td>

<td className="p-3">
  {
    Number(item.new_hire_contract || 0)
    +
    Number(item.new_hire_dw || 0)
    +
    Number(item.new_hire_mutation || 0)
  }
</td>

              <td className="p-3">
                {item.ending_hc}
              </td>

              <td className="p-3">
                {item.attrition_percent}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}