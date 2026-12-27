import { useState } from 'react';
import dashboardApi from '@/api/dashboardApi';
import { useAsync } from '@/hooks/useAsync';
import { formatShortDate } from '@/utils/formatDate';

export const RANGE_OPTIONS = [
  { days: 1, label: 'Hôm nay' },
  { days: 7, label: '7 ngày qua' },
  { days: 30, label: '30 ngày' },
] as const;

export function useDashboard() {
  const [days, setDays] = useState<number>(7);
  const [customRange, setCustomRange] = useState<{ from: string; to: string } | null>(null);
  const state = useAsync(() => dashboardApi.summary(days).then((r) => r.data), [days]);

  const chart = (state.data?.chart ?? []).filter((point) => !customRange || (point.date >= customRange.from && point.date <= customRange.to));
  const labels = chart.map((p) => formatShortDate(p.date));
  const newAccounts = chart.map((p) => p.newAccounts);
  const failedLogins = chart.map((p) => p.failedLogins);
  const successfulLogins = chart.map((p) => p.successfulLogins)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const hasSuccessfulLogins = successfulLogins.length === chart.length;

  const selectPreset = (value: number) => { setCustomRange(null); setDays(value); };
  const selectRange = (from: string, to: string) => { setCustomRange({ from, to }); setDays(90); };

  return {
    days, customRange, selectPreset, selectRange, ...state, labels, newAccounts, failedLogins,
    successfulLogins: hasSuccessfulLogins ? successfulLogins : null,
  };
}
