import { useState, useEffect } from "react";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  TrendingUp, Users, CreditCard, Activity, 
  ArrowUpRight, ArrowDownRight, Target, Zap,
  ShieldAlert, AlertCircle, FileText, BarChart3
} from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";

interface AnalyticsData {
  metrics: {
    totalRevenue: number;
    activeUsers: number;
    totalUsers: number;
    activeSubscriptions: number;
    pendingInvoices: number;
    churnRate: number;
    conversionRate: number;
    mrr: number;
    arr: number;
  };
  charts: {
    revenueTrend: any[];
    userGrowth: any[];
    subscriptionDistribution: any[];
  };
}

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#10b981', '#f59e0b'];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0F172A]/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-white font-bold text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></span>
            {entry.name}: {entry.name.toLowerCase().includes('revenue') || entry.name.toLowerCase().includes('target') ? '$' : ''}{entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const { token } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/analytics", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch analytics");
        return res.json();
      })
      .then(json => {
        setData(json);
        setIsLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setIsLoading(false);
      });
  }, [token]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <div className="h-8 bg-white/5 rounded-lg w-1/4 mb-2 animate-pulse"></div>
          <div className="h-4 bg-white/5 rounded-lg w-1/3 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 glass-card">
        <Activity className="w-12 h-12 text-red-400 mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-white mb-2">Analytics unavailable</h3>
        <p className="text-gray-400 text-center max-w-md">
          {error || "We encountered an issue loading your data. Please try again later."}
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 glow-btn px-6 py-2 rounded-xl text-white font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const kpis = [
    { 
      label: "Total Revenue", 
      value: `$${data.metrics.totalRevenue.toLocaleString()}`, 
      subValue: `ARR: $${data.metrics.arr.toLocaleString()}`,
      icon: TrendingUp,
      color: "blue"
    },
    { 
      label: "Active Users", 
      value: data.metrics.activeUsers.toLocaleString(), 
      subValue: `of ${data.metrics.totalUsers} total`,
      icon: Users,
      color: "purple"
    },
    { 
      label: "Subscribers", 
      value: data.metrics.activeSubscriptions.toLocaleString(), 
      subValue: `${data.metrics.conversionRate}% Conversion`,
      icon: Zap,
      color: "indigo"
    },
    { 
      label: "Churn Rate", 
      value: `${data.metrics.churnRate}%`, 
      subValue: "Customer retention",
      icon: ShieldAlert,
      iconComponent: ShieldAlert,
      color: "rose"
    },
    { 
      label: "Pending Revenue", 
      value: data.metrics.pendingInvoices.toString(), 
      subValue: "Unpaid invoices",
      icon: AlertCircle,
      iconComponent: AlertCircle,
      color: "amber"
    },
    { 
      label: "Monthly MRR", 
      value: `$${data.metrics.mrr.toLocaleString()}`, 
      subValue: "Recurring base",
      icon: Target,
      color: "emerald"
    },
  ];

  const colorClasses: any = {
    blue: "from-blue-500/20 text-blue-400 border-blue-500/30 shadow-blue-500/10",
    purple: "from-purple-500/20 text-purple-400 border-purple-500/30 shadow-purple-500/10",
    indigo: "from-indigo-500/20 text-indigo-400 border-indigo-500/30 shadow-indigo-500/10",
    emerald: "from-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10",
    amber: "from-amber-500/20 text-amber-400 border-amber-500/30 shadow-amber-500/10",
    rose: "from-rose-500/20 text-rose-400 border-rose-500/30 shadow-rose-500/10",
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Real-time Analytics</h1>
          <p className="text-sm text-gray-400 italic">Live data synced from SmartBill MongoDB clusters.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Live Sync Active</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group border border-white/5 shadow-xl"
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${colorClasses[kpi.color].split(' ')[0]} rounded-full blur-2xl group-hover:scale-150 transition-all duration-700`}></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClasses[kpi.color].split(' ')[0]} flex items-center justify-center border ${colorClasses[kpi.color].split(' ')[2]} ${colorClasses[kpi.color].split(' ')[1]}`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] font-black uppercase tracking-widest text-gray-500 mb-1">{kpi.label}</p>
              <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">{kpi.value}</h3>
              <p className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
                {kpi.subValue}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Revenue Performance
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span className="text-gray-400">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white/20"></span>
                <span className="text-gray-400">Target</span>
              </div>
            </div>
          </div>
          <div className="h-80 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.charts.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip content={<ChartTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="rgba(255,255,255,0.1)" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#0F172A', strokeWidth: 2, stroke: '#6366f1' }} 
                  activeDot={{ r: 8, fill: '#6366f1', stroke: '#0B1220' }} 
                  animationDuration={2000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              User Growth
            </h3>
            <select className="bg-white/5 border border-white/10 rounded-lg text-xs text-white px-2 py-1 outline-none focus:border-indigo-500 transition-colors">
              <option value="6m">Last 6 Months</option>
              <option value="12m">Last 12 Months</option>
            </select>
          </div>
          <div className="h-80 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.userGrowth}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#a855f7" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} content={<ChartTooltip />} />
                <Bar dataKey="users" fill="url(#barGradient)" radius={[6, 6, 0, 0]} animationDuration={1500} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-8 flex flex-col"
        >
          <h3 className="text-lg font-semibold text-white mb-8 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Plan Distribution
          </h3>
          <div className="h-64 w-full relative flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.subscriptionDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                  animationDuration={1500}
                >
                  {data.charts.subscriptionDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend 
                   verticalAlign="bottom" 
                   align="center" 
                   iconType="circle"
                   wrapperStyle={{ paddingTop: '20px' }}
                   formatter={(value) => <span className="text-xs text-gray-400 ml-1">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none -mt-4">
              <p className="text-2xl font-bold text-white leading-none">{data.metrics.activeSubscriptions}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Total</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
          className="lg:col-span-2 glass-card p-8 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none"></div>
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Live Performance Metrics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
             <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Conversion Rate</span>
                      <span className="text-xs font-bold text-emerald-400">{data.metrics.conversionRate}%</span>
                   </div>
                   <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${data.metrics.conversionRate}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="bg-emerald-500 h-full rounded-full"
                      />
                   </div>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Churn Index</span>
                      <span className="text-xs font-bold text-rose-400">{data.metrics.churnRate}%</span>
                   </div>
                   <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${data.metrics.churnRate}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="bg-rose-500 h-full rounded-full"
                      />
                   </div>
                </div>
             </div>
             
             <div className="space-y-3">
                <div className="flex items-start gap-4 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                   <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                      <FileText className="w-5 h-5" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white mb-1">Unpaid Balance</p>
                      <p className="text-xs text-gray-400 leading-relaxed">There are currently <span className="text-white font-bold">{data.metrics.pendingInvoices}</span> pending invoices awaiting payment.</p>
                   </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10">
                   <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                      <CreditCard className="w-5 h-5" />
                   </div>
                   <div>
                      <p className="text-sm font-bold text-white mb-1">Projected MRR</p>
                      <p className="text-xs text-gray-400 leading-relaxed">Expected recurring revenue for next cycle: <span className="text-white font-bold">${data.metrics.mrr.toLocaleString()}</span>.</p>
                   </div>
                </div>
             </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
