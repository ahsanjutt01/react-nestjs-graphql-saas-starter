import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowRight, ArrowUpRight, Banknote, DollarSign, Search, TrendingUp, Trophy, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeading } from '@/components/shared/PageHeading';
import { DataTable } from '@/components/shared/DataTable';
import { RevenueMixChart, SalesTrendChart } from '@/components/dashboard/DashboardCharts';
import { dailyMetrics, demoOrders, formatDemoDate, formatMoney, summarizeMetrics, topPerformers, type DashboardPeriod, type DemoOrder } from '@/data/dashboard-demo';

const statusStyles: Record<DemoOrder['status'], string> = {
  Completed: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  Processing: 'border-primary/25 bg-primary/10 text-primary',
  Pending: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
};
const orderColumns: ColumnDef<DemoOrder>[] = [
  { accessorKey: 'id', header: 'Order', cell: ({ row }) => <span className="font-medium">{row.original.id}</span> },
  { accessorKey: 'customer', header: 'Customer' },
  { accessorKey: 'date', header: 'Date', cell: ({ row }) => formatDemoDate(row.original.date) },
  { accessorKey: 'amount', header: 'Amount', cell: ({ row }) => <span className="font-medium tabular-nums">{formatMoney(row.original.amount)}</span> },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="outline" className={statusStyles[row.original.status]}>{row.original.status}</Badge> },
];
function changeLabel(current: number, previous: number) {
  const percent = previous ? (current - previous) / previous * 100 : 0;
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`;
}

export function DashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>('30');
  const [search, setSearch] = useState('');
  const count = Number(period);
  const selectedDays = dailyMetrics.slice(-count);
  const totals = summarizeMetrics(selectedDays);
  const previous = summarizeMetrics(dailyMetrics.slice(-count * 2, -count));
  const startDate = selectedDays[0].date;
  const orders = demoOrders.filter(order => order.date >= startDate && `${order.id} ${order.customer} ${order.status}`.toLowerCase().includes(search.trim().toLowerCase()));
  const cards = [
    { label: 'Total revenue', value: totals.revenue, previous: previous.revenue, icon: TrendingUp, gradient: 'from-emerald-500/15', iconStyle: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    { label: 'Collections', value: totals.collections, previous: previous.collections, icon: Banknote, gradient: 'from-blue-500/15', iconStyle: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
    { label: 'Outstanding', value: totals.outstanding, previous: previous.outstanding, icon: Wallet, gradient: 'from-amber-500/15', iconStyle: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
    { label: 'Net profit', value: totals.profit, previous: previous.profit, icon: DollarSign, gradient: 'from-violet-500/15', iconStyle: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
  ];

  return <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 p-4 sm:p-6">
    <PageHeading title="Welcome back" description="A snapshot of your workspace performance." action={<div className="flex flex-wrap items-center gap-3"><Badge variant="outline" className="border-primary/25 bg-primary/10 text-primary">Demo data</Badge><Select value={period} onValueChange={value => { if (value === '7' || value === '30' || value === '90') setPeriod(value); }}><SelectTrigger aria-label="Dashboard period" className="w-40 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="7">Last 7 days</SelectItem><SelectItem value="30">Last 30 days</SelectItem><SelectItem value="90">Last 90 days</SelectItem></SelectContent></Select></div>} />
    <p className="-mt-3 text-xs text-muted-foreground" aria-live="polite">Showing last {period} days · Sample period ending 14 Nov 2026</p>

    <section aria-label="Dashboard summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(card => <Card key={card.label} className={`border-border/40 bg-gradient-to-br ${card.gradient} to-card`}>
        <CardHeader className="flex flex-row items-start justify-between gap-3 pb-1"><CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle><span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${card.iconStyle}`}><card.icon className="size-4" /></span></CardHeader>
        <CardContent className="space-y-3"><p className="text-2xl font-semibold tracking-tight tabular-nums" data-testid={`metric-${card.label.toLowerCase().replaceAll(' ', '-')}`}>{formatMoney(card.value)}</p><div className="flex flex-wrap items-center gap-2 text-xs"><Badge variant="outline" className="gap-1 border-border/60 bg-background/40 text-foreground"><ArrowUpRight className="size-3" />{changeLabel(card.value, card.previous)}</Badge><span className="text-muted-foreground">vs previous {period} days</span></div></CardContent>
      </Card>)}
    </section>

    <section aria-label="Dashboard charts" className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"><SalesTrendChart data={selectedDays} /><RevenueMixChart revenue={totals.revenue} /></section>

    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card className="min-w-0 border-border/40"><CardHeader className="gap-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>Recent orders</CardTitle><CardDescription>Fictional orders for your selected period</CardDescription></div><Badge variant="secondary">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</Badge></div><div className="relative"><Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" /><Input aria-label="Search orders" placeholder="Search orders, customers, or status…" value={search} onChange={event => setSearch(event.target.value)} className="bg-background pl-9" /></div></CardHeader><CardContent><DataTable columns={orderColumns} data={orders} emptyMessage="No orders match your search." /></CardContent></Card>
      <Card className="min-w-0 border-border/40"><CardHeader><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25"><Trophy className="size-4 text-primary" /></span><div><CardTitle>Top performers</CardTitle><CardDescription>Sample share of collections</CardDescription></div></div></CardHeader><CardContent><ol className="space-y-5">{topPerformers.map((person, index) => <li key={person.name} className="flex items-center gap-3"><span className="w-3 text-xs text-muted-foreground">{index + 1}</span><Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">{person.initials}</AvatarFallback></Avatar><div className="min-w-0 flex-1 space-y-2"><div className="flex flex-wrap justify-between gap-1 text-sm"><span className="font-medium">{person.name}</span><span className="tabular-nums">{formatMoney(totals.collections * person.share)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${person.share * 100}%` }} /></div></div></li>)}</ol></CardContent></Card>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/50 bg-card/60 p-4"><p className="text-sm text-muted-foreground">Make this dashboard your own with the shared component library.</p><Button variant="ghost" size="sm" asChild><Link to="/components">Explore components<ArrowRight className="size-4" /></Link></Button></div>
  </div>;
}
