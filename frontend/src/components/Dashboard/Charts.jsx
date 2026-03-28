import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export function MonthlyBarChart({ data }) {
  if (!data || data.length === 0)
    return <p className="text-sm text-gray-500 text-center py-8">No data available</p>;

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Revenue ($)',
        data: data.map((d) => d.totalAmount),
        backgroundColor: 'rgba(37, 99, 235, 0.8)',
        borderRadius: 6,
        barThickness: 32,
      },
      {
        label: 'Count',
        data: data.map((d) => d.count),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderRadius: 6,
        barThickness: 32,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { usePointStyle: true, padding: 20, font: { size: 12 } } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } } },
    },
  };

  return (
    <div className="h-[300px] sm:h-[350px]">
      <Bar data={chartData} options={options} />
    </div>
  );
}

export function StatusDoughnutChart({ statusBreakdown }) {
  if (!statusBreakdown) return null;

  const data = {
    labels: ['Paid', 'Pending', 'Overdue', 'Cancelled'],
    datasets: [
      {
        data: [
          statusBreakdown.paid || 0,
          statusBreakdown.pending || 0,
          statusBreakdown.overdue || 0,
          statusBreakdown.cancelled || 0,
        ],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#9ca3af'],
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16, font: { size: 12 } } },
    },
  };

  return (
    <div className="h-[250px] sm:h-[300px]">
      <Doughnut data={data} options={options} />
    </div>
  );
}
