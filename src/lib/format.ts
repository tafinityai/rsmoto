export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDate(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STEPS = [
  { key: 'PENDING', label: 'Order Placed', desc: 'Received & awaiting confirmation' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Verified by RS Moto dispatch team' },
  { key: 'PACKED', label: 'Packed', desc: 'Quality-checked & securely boxed' },
  { key: 'SHIPPED', label: 'Shipped', desc: 'Handed over to courier partner' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'With local delivery executive' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Signed & delivered to destination' },
] as const;

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export function statusColor(status: string): string {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/30';
    case 'CONFIRMED':
      return 'bg-blue-500/12 text-blue-700 dark:text-blue-400 border-blue-500/30';
    case 'PACKED':
      return 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-400 border-indigo-500/30';
    case 'SHIPPED':
      return 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-400 border-cyan-500/30';
    case 'OUT_FOR_DELIVERY':
      return 'bg-orange-500/12 text-orange-700 dark:text-orange-400 border-orange-500/30';
    case 'DELIVERED':
      return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
    case 'CANCELLED':
      return 'bg-red-500/12 text-red-700 dark:text-red-400 border-red-500/30';
    case 'OPEN':
      return 'bg-red-500/12 text-red-700 dark:text-red-400 border-red-500/30';
    case 'IN_PROGRESS':
      return 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/30';
    case 'RESOLVED':
      return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
    case 'CLOSED':
      return 'bg-zinc-500/12 text-zinc-700 dark:text-zinc-400 border-zinc-500/30';
    default:
      return 'bg-zinc-500/12 text-zinc-700 dark:text-zinc-300 border-zinc-500/30';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
