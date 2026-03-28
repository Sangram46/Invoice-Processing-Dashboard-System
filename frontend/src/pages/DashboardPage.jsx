import { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService';
import StatsCards from '../components/Dashboard/StatsCards';
import { MonthlyBarChart, StatusDoughnutChart } from '../components/Dashboard/Charts';
import RecentInvoices from '../components/Dashboard/RecentInvoices';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardService.getStats();
        setStats(res.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="space-y-6 lg:space-y-8">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your invoice activity</p>
      </div>

      <StatsCards overview={stats?.overview} statusBreakdown={stats?.statusBreakdown} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5 lg:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
          <MonthlyBarChart data={stats?.monthlyData} />
        </div>
        <div className="card p-5 lg:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Breakdown</h3>
          <StatusDoughnutChart statusBreakdown={stats?.statusBreakdown} />
        </div>
      </div>

      <div className="card p-5 lg:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Invoices</h3>
        <RecentInvoices invoices={stats?.recentInvoices} />
      </div>
    </div>
  );
}
