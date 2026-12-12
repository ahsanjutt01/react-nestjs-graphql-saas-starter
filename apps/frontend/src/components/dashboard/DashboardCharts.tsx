import { Activity, ChartPie } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { formatDemoDate, formatMoney, type DailyMetric } from '@/data/dashboard-demo';

const trendConfig = {
  sales: { label: 'Sales', color: 'var(--primary)' },
  collections: { label: 'Collections', color: 'var(--chart-2)' },
} satisfies ChartConfig;
const mixConfig = {
  direct: { label: 'Direct', color: 'var(--primary)' },
  online: { label: 'Online', color: 'var(--chart-2)' },
  partners: { label: 'Partners', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function SalesTrendChart({ data }: { data: DailyMetric[] }) {
  const first = data[0];
  const last = data[data.length - 1];
  return <Card className="min-w-0 border-border/40">
    <CardHeader>
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25"><Activity className="size-4 text-primary" /></span>
        <div><CardTitle>Sales vs Collections</CardTitle><CardDescription>{first && last ? `${formatDemoDate(first.date)} – ${formatDemoDate(last.date)} · Daily totals` : 'Daily totals'}</CardDescription></div>
      </div>
    </CardHeader>
    <CardContent className="px-2 pt-2 sm:px-4">
      <ChartContainer config={trendConfig} className="aspect-auto h-[280px] w-full" role="img" aria-label="Daily sales and collections chart">
        <AreaChart data={data} margin={{ left: 0, right: 12, top: 12, bottom: 0 }}>
          <defs>
            <linearGradient id="demo-sales-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-sales)" stopOpacity={0.45} /><stop offset="100%" stopColor="var(--color-sales)" stopOpacity={0.02} /></linearGradient>
            <linearGradient id="demo-collections-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-collections)" stopOpacity={0.25} /><stop offset="100%" stopColor="var(--color-collections)" stopOpacity={0.02} /></linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} minTickGap={40} tickFormatter={formatDemoDate} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} width={48} tickFormatter={value => `${Number(value) / 1000}k`} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={value => formatDemoDate(String(value))} />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Area dataKey="collections" type="monotone" stroke="var(--color-collections)" fill="url(#demo-collections-fill)" strokeWidth={2} isAnimationActive={false} />
          <Area dataKey="sales" type="monotone" stroke="var(--color-sales)" fill="url(#demo-sales-fill)" strokeWidth={2} isAnimationActive={false} />
        </AreaChart>
      </ChartContainer>
    </CardContent>
  </Card>;
}

export function RevenueMixChart({ revenue }: { revenue: number }) {
  const direct = Math.round(revenue * 0.46);
  const online = Math.round(revenue * 0.34);
  const data = [
    { channel: 'direct', label: 'Direct', value: direct, percent: 46 },
    { channel: 'online', label: 'Online', value: online, percent: 34 },
    { channel: 'partners', label: 'Partners', value: revenue - direct - online, percent: 20 },
  ];
  return <Card className="min-w-0 border-border/40">
    <CardHeader><div className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25"><ChartPie className="size-4 text-primary" /></span><div><CardTitle>Revenue by channel</CardTitle><CardDescription>Sample channel distribution</CardDescription></div></div></CardHeader>
    <CardContent className="space-y-3">
      <ChartContainer config={mixConfig} className="mx-auto aspect-square h-[190px] w-full" role="img" aria-label="Revenue by channel: Direct 46%, Online 34%, Partners 20%">
        <PieChart><ChartTooltip content={<ChartTooltipContent nameKey="channel" hideLabel />} /><Pie data={data} dataKey="value" nameKey="channel" innerRadius={55} outerRadius={84} paddingAngle={4} stroke="var(--card)" strokeWidth={3} isAnimationActive={false}>{data.map(item => <Cell key={item.channel} fill={`var(--color-${item.channel})`} />)}</Pie></PieChart>
      </ChartContainer>
      <ul className="space-y-3">{data.map(item => <li key={item.channel} className="flex items-center gap-2 text-sm"><span className="size-2 rounded-full" style={{ backgroundColor: mixConfig[item.channel as keyof typeof mixConfig].color }} /><span className="text-muted-foreground">{item.label}</span><span className="ml-auto font-medium tabular-nums">{item.percent}%</span><span className="w-28 text-right text-xs text-muted-foreground tabular-nums">{formatMoney(item.value)}</span></li>)}</ul>
    </CardContent>
  </Card>;
}
