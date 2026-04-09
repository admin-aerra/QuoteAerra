import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'

const STATUS_COLORS = [
  'hsl(217 91% 60%)',
  'hsl(142 76% 36%)',
  'hsl(48 96% 53%)',
  'hsl(0 84% 60%)',
  'hsl(262 83% 58%)',
  'hsl(199 89% 48%)',
  'hsl(346 77% 50%)',
  'hsl(24 95% 53%)',
]

interface StatusChartProps {
  data: Array<{ status: string; count: number }>
  isLoading?: boolean
}

export function StatusChart({ data, isLoading }: StatusChartProps) {
  if (isLoading) {
    return <Skeleton className='h-[350px] w-full rounded-full' />
  }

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
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={STATUS_COLORS[index % STATUS_COLORS.length]}
            />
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
