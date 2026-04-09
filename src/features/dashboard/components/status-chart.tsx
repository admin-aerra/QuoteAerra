import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import type { StatusDistribution } from '../lib/dashboard-data'

interface StatusChartProps {
  data: StatusDistribution[]
}

export function StatusChart({ data }: StatusChartProps) {
  if (data.length === 0) {
    return (
      <div className='flex h-[350px] items-center justify-center text-sm text-muted-foreground'>
        No status data available
      </div>
    )
  }

  return (
    <ResponsiveContainer width='100%' height={350}>
      <PieChart>
        <Pie
          data={data}
          cx='50%'
          cy='50%'
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey='count'
          nameKey='status'
          label={({ name, value }) => `${name}: ${value}`}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
        {/* eslint-disable @typescript-eslint/no-explicit-any */}
        <Tooltip
          formatter={(value: any) => [`${Number(value)} documents`, 'Count']}
        />
        {/* eslint-enable @typescript-eslint/no-explicit-any */}
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
