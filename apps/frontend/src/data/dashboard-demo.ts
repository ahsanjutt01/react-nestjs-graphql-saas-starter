/** Fictional, deterministic demo fixtures. Replace this module with your project's data. */
export const DEMO_END_DATE = '2026-11-14';
export type DashboardPeriod = '7' | '30' | '90';
export type DailyMetric = { date: string; sales: number; collections: number; expenses: number };
export type DemoOrder = {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: 'Completed' | 'Pending' | 'Processing';
};

export function formatMoney(value: number) {
  return `Rs ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)}`;
}
export function formatDemoDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(`${value}T00:00:00Z`));
}
function daysBeforeEnd(offset: number) {
  const date = new Date(`${DEMO_END_DATE}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}
export const dailyMetrics: DailyMetric[] = Array.from({ length: 180 }, (_, index) => {
  const sales = 28000 + index * 170 + (index % 7) * 1900 + (index % 3) * 650;
  return {
    date: daysBeforeEnd(179 - index),
    sales,
    collections: Math.round(sales * (0.64 + (index % 5) * 0.04)),
    expenses: Math.round(sales * 0.12),
  };
});
export function summarizeMetrics(rows: DailyMetric[]) {
  return rows.reduce((total, row) => ({
    revenue: total.revenue + row.sales,
    collections: total.collections + row.collections,
    outstanding: total.outstanding + row.sales - row.collections,
    profit: total.profit + Math.round(row.sales * 0.29) - row.expenses,
  }), { revenue: 0, collections: 0, outstanding: 0, profit: 0 });
}
export const demoOrders: DemoOrder[] = [
  { id: 'ORD-1048', customer: 'Northstar Studio', date: daysBeforeEnd(0), amount: 48500, status: 'Completed' },
  { id: 'ORD-1047', customer: 'Oak & Pine', date: daysBeforeEnd(1), amount: 24750, status: 'Processing' },
  { id: 'ORD-1046', customer: 'Atlas Supply', date: daysBeforeEnd(2), amount: 63200, status: 'Completed' },
  { id: 'ORD-1045', customer: 'Brightline Co.', date: daysBeforeEnd(4), amount: 18200, status: 'Pending' },
  { id: 'ORD-1044', customer: 'Harbor Collective', date: daysBeforeEnd(8), amount: 35900, status: 'Completed' },
  { id: 'ORD-1043', customer: 'Maple Works', date: daysBeforeEnd(11), amount: 52750, status: 'Processing' },
  { id: 'ORD-1042', customer: 'Summit House', date: daysBeforeEnd(22), amount: 28400, status: 'Completed' },
  { id: 'ORD-1041', customer: 'Cedar & Stone', date: daysBeforeEnd(46), amount: 41300, status: 'Completed' },
];
export const topPerformers = [
  { name: 'Alex Morgan', initials: 'AM', share: 0.29 },
  { name: 'Sam Taylor', initials: 'ST', share: 0.24 },
  { name: 'Jamie Parker', initials: 'JP', share: 0.20 },
  { name: 'Jordan Lee', initials: 'JL', share: 0.16 },
  { name: 'Casey Reed', initials: 'CR', share: 0.11 },
];
