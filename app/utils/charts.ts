import type { DailyPoint } from '@/types'
import {
  formatCompactCop,
  formatCop,
  formatNumber,
  shortDay,
} from '@/utils/format'

/// Dos series y siempre el mismo color para cada una. El par está validado para
/// daltonismo y contraste sobre blanco; si agregas otro, valídalo antes.
export const SERIES = {
  requests: { label: 'Solicitudes', color: '#3B63B8' },
  completed: { label: 'Completadas', color: '#D9773A' },
} as const

const INK = '#646979'
const FONT = { family: "'Nunito Variable', sans-serif", size: 13 }

export const activityData = (daily: DailyPoint[]) => ({
  labels: daily.map((point) => shortDay(point.day)),
  datasets: (['requests', 'completed'] as const).map((key) => ({
    label: SERIES[key].label,
    data: daily.map((point) => point[key]),
    borderColor: SERIES[key].color,
    backgroundColor: SERIES[key].color,
    borderWidth: 2,
    tension: 0.2,
    pointRadius: 0,
    pointHoverRadius: 5,
    pointHoverBorderWidth: 2,
    pointHoverBorderColor: '#FFFFFF',
  })),
})

export const billedData = (daily: DailyPoint[]) => ({
  labels: daily.map((point) => shortDay(point.day)),
  datasets: [
    {
      label: 'Facturado',
      data: daily.map((point) => point.billed),
      backgroundColor: SERIES.requests.color,
      borderRadius: { topLeft: 4, topRight: 4 },
      maxBarThickness: 24,
    },
  ],
})

/// El tooltip sale al pasar por cualquier punto del día, no solo sobre la marca.
export const chartOptions = (money = false, legend = false) => ({
  maintainAspectRatio: false,
  animation: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      display: legend,
      align: 'start',
      labels: { font: FONT, color: INK, usePointStyle: true, boxHeight: 7 },
    },
    tooltip: {
      callbacks: {
        label: (context: {
          dataset: { label?: string }
          parsed: { y: number }
        }) =>
          ` ${context.dataset.label}: ${(money ? formatCop : formatNumber)(context.parsed.y)}`,
      },
    },
  },
  scales: {
    x: {
      ticks: { font: FONT, color: INK, maxRotation: 0, autoSkipPadding: 18 },
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: '#EDEDF3' },
      ticks: {
        font: FONT,
        color: INK,
        precision: 0,
        maxTicksLimit: 5,
        callback: (value: number) =>
          money ? formatCompactCop(value) : formatNumber(value),
      },
    },
  },
})
