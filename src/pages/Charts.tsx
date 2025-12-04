import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, Heart, Droplets, Scale, TrendingUp, TrendingDown,
  Calendar, ChevronLeft, ChevronRight
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, BarChart, Bar
} from 'recharts';

type TimeRange = '7d' | '30d' | '90d';
type ChartType = 'blood_pressure' | 'weight' | 'hydration' | 'heart_rate';

const chartConfigs = {
  blood_pressure: { 
    label: 'Blood Pressure', 
    icon: Heart, 
    color: '#FF6B6B',
    unit: 'mmHg'
  },
  weight: { 
    label: 'Weight', 
    icon: Scale, 
    color: '#95E1D3',
    unit: 'kg'
  },
  hydration: { 
    label: 'Hydration', 
    icon: Droplets, 
    color: '#3ABEFF',
    unit: 'ml'
  },
  heart_rate: { 
    label: 'Heart Rate', 
    icon: Activity, 
    color: '#FF8E8E',
    unit: 'bpm'
  },
};

export default function Charts() {
  const { state } = useApp();
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [selectedChart, setSelectedChart] = useState<ChartType>('blood_pressure');

  const getDaysCount = () => {
    switch (timeRange) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
    }
  };

  const getDateRange = () => {
    const end = new Date();
    const start = subDays(end, getDaysCount() - 1);
    return eachDayOfInterval({ start, end });
  };

  // Prepare BP data
  const getBPData = () => {
    const dates = getDateRange();
    return dates.map(date => {
      const dateStr = date.toDateString();
      const readings = state.vitalsLogs.filter(
        v => v.type === 'blood_pressure' && new Date(v.loggedAt).toDateString() === dateStr
      );
      const avgSystolic = readings.length > 0 
        ? Math.round(readings.reduce((sum, r) => sum + r.value, 0) / readings.length)
        : null;
      const avgDiastolic = readings.length > 0 
        ? Math.round(readings.reduce((sum, r) => sum + (r.secondaryValue || 0), 0) / readings.length)
        : null;
      return {
        date: format(date, 'MMM d'),
        systolic: avgSystolic,
        diastolic: avgDiastolic,
      };
    });
  };

  // Prepare weight data
  const getWeightData = () => {
    const dates = getDateRange();
    return dates.map(date => {
      const dateStr = date.toDateString();
      const reading = state.vitalsLogs.find(
        v => v.type === 'weight' && new Date(v.loggedAt).toDateString() === dateStr
      );
      return {
        date: format(date, 'MMM d'),
        weight: reading?.value || null,
      };
    });
  };

  // Prepare hydration data
  const getHydrationData = () => {
    const dates = getDateRange();
    return dates.map(date => {
      const dateStr = date.toDateString();
      const total = state.hydrationLogs
        .filter(log => new Date(log.loggedAt).toDateString() === dateStr)
        .reduce((sum, log) => sum + log.amountMl, 0);
      return {
        date: format(date, 'MMM d'),
        amount: total,
        goal: state.hydrationGoal.dailyGoalMl,
      };
    });
  };

  // Prepare heart rate data
  const getHeartRateData = () => {
    const dates = getDateRange();
    return dates.map(date => {
      const dateStr = date.toDateString();
      const readings = state.vitalsLogs.filter(
        v => v.type === 'heart_rate' && new Date(v.loggedAt).toDateString() === dateStr
      );
      const avgHR = readings.length > 0 
        ? Math.round(readings.reduce((sum, r) => sum + r.value, 0) / readings.length)
        : null;
      return {
        date: format(date, 'MMM d'),
        heartRate: avgHR,
      };
    });
  };

  const getData = () => {
    switch (selectedChart) {
      case 'blood_pressure': return getBPData();
      case 'weight': return getWeightData();
      case 'hydration': return getHydrationData();
      case 'heart_rate': return getHeartRateData();
    }
  };

  const config = chartConfigs[selectedChart];
  const Icon = config.icon;
  const data = getData();

  // Calculate stats
  const getStats = () => {
    switch (selectedChart) {
      case 'blood_pressure': {
        const validData = data.filter((d: any) => d.systolic !== null);
        if (validData.length === 0) return { avg: '—', trend: 0 };
        const avg = Math.round(validData.reduce((sum: number, d: any) => sum + d.systolic, 0) / validData.length);
        const firstHalf = validData.slice(0, Math.floor(validData.length / 2));
        const secondHalf = validData.slice(Math.floor(validData.length / 2));
        const firstAvg = firstHalf.length > 0 ? firstHalf.reduce((sum: number, d: any) => sum + d.systolic, 0) / firstHalf.length : 0;
        const secondAvg = secondHalf.length > 0 ? secondHalf.reduce((sum: number, d: any) => sum + d.systolic, 0) / secondHalf.length : 0;
        return { avg: `${avg} mmHg`, trend: secondAvg - firstAvg };
      }
      case 'weight': {
        const weightData = data as { date: string; weight: number | null }[];
        const validData = weightData.filter((d) => d.weight !== null);
        if (validData.length === 0) return { avg: '—', trend: 0 };
        const latest = validData[validData.length - 1]?.weight || 0;
        const first = validData[0]?.weight || 0;
        return { avg: `${latest} kg`, trend: latest - first };
      }
      case 'hydration': {
        const validData = data.filter((d: any) => d.amount > 0);
        if (validData.length === 0) return { avg: '—', trend: 0 };
        const avg = Math.round(validData.reduce((sum: number, d: any) => sum + d.amount, 0) / validData.length);
        return { avg: `${(avg / 1000).toFixed(1)}L`, trend: 0 };
      }
      case 'heart_rate': {
        const validData = data.filter((d: any) => d.heartRate !== null);
        if (validData.length === 0) return { avg: '—', trend: 0 };
        const avg = Math.round(validData.reduce((sum: number, d: any) => sum + d.heartRate, 0) / validData.length);
        return { avg: `${avg} bpm`, trend: 0 };
      }
    }
    return { avg: '—', trend: 0 };
  };

  const stats = getStats();

  const renderChart = () => {
    switch (selectedChart) {
      case 'blood_pressure':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Line 
              type="monotone" 
              dataKey="systolic" 
              stroke="#FF6B6B" 
              strokeWidth={2}
              dot={{ fill: '#FF6B6B', r: 3 }}
              connectNulls
            />
            <Line 
              type="monotone" 
              dataKey="diastolic" 
              stroke="#3ABEFF" 
              strokeWidth={2}
              dot={{ fill: '#3ABEFF', r: 3 }}
              connectNulls
            />
          </LineChart>
        );
      case 'hydration':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              formatter={(value: number) => [`${(value / 1000).toFixed(1)}L`, 'Amount']}
            />
            <Bar dataKey="amount" fill="#3ABEFF" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      default:
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
            />
            <Area 
              type="monotone" 
              dataKey={selectedChart === 'weight' ? 'weight' : 'heartRate'} 
              stroke={config.color}
              fill={`${config.color}20`}
              strokeWidth={2}
              connectNulls
            />
          </AreaChart>
        );
    }
  };

  return (
    <PageContainer
      header={
        <h1 className="text-xl font-bold text-foreground">Health Charts</h1>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Chart Type Selection */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {(Object.keys(chartConfigs) as ChartType[]).map((type) => {
            const c = chartConfigs[type];
            const CIcon = c.icon;
            return (
              <button
                key={type}
                onClick={() => setSelectedChart(type)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                  selectedChart === type
                    ? 'gradient-primary text-primary-foreground shadow-button'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                <CIcon className="h-4 w-4" />
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Stats Card */}
        <motion.div
          key={selectedChart}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-5 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="p-2 rounded-xl"
                style={{ backgroundColor: `${config.color}20` }}
              >
                <Icon className="h-6 w-6" style={{ color: config.color }} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">{config.label}</h2>
                <p className="text-sm text-muted-foreground">Last {getDaysCount()} days</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-foreground">{stats.avg}</p>
              {stats.trend !== 0 && (
                <p className={cn(
                  'text-sm flex items-center justify-end gap-1',
                  stats.trend > 0 ? 'text-destructive' : 'text-secondary'
                )}>
                  {stats.trend > 0 ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {Math.abs(stats.trend).toFixed(1)}
                </p>
              )}
            </div>
          </div>

          {/* Time Range */}
          <div className="flex gap-2 mb-4">
            {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'flex-1 py-1.5 rounded-lg text-sm font-medium transition-all',
                  timeRange === range
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>

          {/* Chart */}
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Legend for BP */}
        {selectedChart === 'blood_pressure' && (
          <div className="flex justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF6B6B]" />
              <span className="text-muted-foreground">Systolic</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#3ABEFF]" />
              <span className="text-muted-foreground">Diastolic</span>
            </div>
          </div>
        )}

        {/* No Data Message */}
        {data.every((d: any) => {
          const values = Object.values(d).filter(v => typeof v === 'number');
          return values.every(v => v === 0 || v === null);
        }) && (
          <div className="text-center py-8 bg-card rounded-2xl shadow-card">
            <Activity className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">No data for this period</p>
            <p className="text-sm text-muted-foreground">Start logging to see your trends</p>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
