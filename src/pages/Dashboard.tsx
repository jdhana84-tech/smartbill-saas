import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Users, CreditCard, Activity, DollarSign, ArrowUpRight, Zap, TrendingUp, FileText } from "lucide-react";
import { motion } from "motion/react";

interface SubscriptionDetails {
  subscription: any;
  plan: any;
  transactions: any[];
}

interface AdminAnalytics {
  metrics: {
    activeUsers: number;
    activeSubscriptions: number;
    totalRevenue: number;
    churnRate: number;
    mrr: number;
    arr: number;
  };
  charts: {
    revenueTrend: any[];
    userGrowth: any[];
    subscriptionDistribution: any[];
  };
}

const ChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0F172A]/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-white font-bold text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></span>
            <span className="capitalize">{entry.name}</span>: {entry.name.toLowerCase().includes('revenue') ? '$' : ''}{entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [healthStatus, setHealthStatus] = useState<string>("Checking...");
  const [subDetails, setSubDetails] = useState<SubscriptionDetails | null>(null);
  const [adminData, setAdminData] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { token, user } = useAuth();
  
  const isAdminOrStaff = user?.role === "admin" || user?.role === "staff" || user?.role === "super_admin";

  useEffect(() => {
    fetch("/api/health")
      .then(res => res.json())
      .then(data => setHealthStatus(data.message))
      .catch(() => setHealthStatus("API Connection Failed"));

    if (token) {
      if (isAdminOrStaff) {
        fetch("/api/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => setAdminData(data))
          .catch(console.error)
          .finally(() => setIsLoading(false));
      } else {
        fetch("/api/subscriptions/me", {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => setSubDetails(data))
          .catch(console.error)
          .finally(() => setIsLoading(false));
      }
    }
  }, [token, isAdminOrStaff]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 bg-white/5 rounded-lg w-1/4 mb-2 animate-pulse"></div>
          <div className="h-4 bg-white/5 rounded-lg w-1/3 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-white/5 rounded-2xl animate-pulse"></div>
          <div className="h-32 bg-white/5 rounded-2xl animate-pulse"></div>
          <div className="h-32 bg-white/5 rounded-2xl animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-white/5 rounded-2xl animate-pulse"></div>
          <div className="h-96 bg-white/5 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  // --- Super Admin / Admin Dashboard ---
  if (isAdminOrStaff && adminData) {
    const isSuperAdmin = user?.role === 'super_admin';
    const isStaff = user?.role === 'staff';
    
    return (
      <div className="space-y-6 md:space-y-8 pb-10">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
              {isSuperAdmin ? 'Platform Management Console' : isStaff ? 'Operations Control Center' : 'Organization Overview'}
            </h1>
            <p className="text-sm text-gray-400">
              {isSuperAdmin 
                ? 'Comprehensive audit of global SaaS performance and organization growth.' 
                : isStaff 
                ? 'Monitoring real-time platform activity and operational health.' 
                : 'Tracking organization revenue, growth, and user engagement.'}
            </p>
          </div>
          <div className={`self-start md:self-auto px-4 py-1.5 rounded-xl border font-black text-[10px] uppercase tracking-[0.2em] shadow-lg flex items-center gap-2
            ${isSuperAdmin 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5' 
              : isStaff 
              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-purple-500/5'
              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-indigo-500/5'}
          `}>
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse 
              ${isSuperAdmin ? 'bg-emerald-400' : isStaff ? 'bg-purple-400' : 'bg-indigo-400'}
            `}></div>
            {user?.role?.replace('_', ' ')} Portal
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <motion.div 
            whileHover={{ y: -4 }}
            className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)] shrink-0">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{isSuperAdmin ? 'Platform MRR' : 'Monthly Recurring'}</p>
                <h3 className="text-xl md:text-2xl font-bold text-white mt-1 font-mono">${(adminData.metrics.mrr || 1240).toLocaleString()}</h3>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-500"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)] shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{isSuperAdmin ? 'Platform ARR' : 'Growth Velocity'}</p>
                <h3 className="text-xl md:text-2xl font-bold text-white mt-1 font-mono">{isSuperAdmin ? `$${(adminData.metrics.arr || 14880).toLocaleString()}` : '+24.8%'}</h3>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all duration-500"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)] shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{isSuperAdmin ? 'Total Organizations' : 'Active Users'}</p>
                <h3 className="text-xl md:text-2xl font-bold text-white mt-1 font-mono">{isSuperAdmin ? '12' : adminData.metrics.activeUsers}</h3>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -4 }}
            className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all duration-500"></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)] shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">System Status</p>
                <h3 className="text-xl md:text-2xl font-bold text-white mt-1 font-mono">99.9%</h3>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="glass-card p-4 md:p-6 pb-10">
            <h3 className="text-lg font-bold text-white mb-8 border-b border-white/5 pb-4 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              {isSuperAdmin ? 'Platform Revenue Velocity' : 'Organization Earnings'}
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={adminData.charts.revenueTrend}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(val) => `$${val}`} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-4 md:p-6 pb-10">
            <h3 className="text-lg font-bold text-white mb-8 border-b border-white/5 pb-4 uppercase tracking-widest flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              User Onboarding Rate
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adminData.charts.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} content={<ChartTooltip />} />
                  <Bar dataKey="users" fill="#a855f7" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {isStaff && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="glass-card p-6 border-l-4 border-purple-500">
                <h4 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4">Urgent Operations</h4>
                <div className="space-y-4">
                   {[1, 2].map(i => (
                     <div key={i} className="flex items-center justify-between p-4 bg-white/[0.02] rounded-xl border border-white/5">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-red-400" />
                           <span className="text-sm font-bold text-white">Manual billing adjustment for ID: {1000 + i}</span>
                        </div>
                        <button className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Process</button>
                     </div>
                   ))}
                </div>
             </div>
             <div className="glass-card p-6 border-l-4 border-emerald-500">
                <h4 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4">Support Summary</h4>
                <div className="flex items-center justify-between">
                   <div className="text-center flex-1">
                      <p className="text-2xl font-black text-white">12</p>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Open</p>
                   </div>
                   <div className="w-px h-10 bg-white/5" />
                   <div className="text-center flex-1">
                      <p className="text-2xl font-black text-white">4</p>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Urgent</p>
                   </div>
                   <div className="w-px h-10 bg-white/5" />
                   <div className="text-center flex-1">
                      <p className="text-2xl font-black text-white">99%</p>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">SLA Score</p>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    );
  }

  // --- User Dashboard ---
  const { subscription, plan, transactions } = subDetails || {};
  const successfulTxCount = transactions?.filter((t: any) => t.status === 'success').length || 0;
  const totalSpent = transactions?.filter((t: any) => t.status === 'success').reduce((acc: number, t: any) => acc + t.amount, 0) || 0;

  return (
    <div className="space-y-6 md:space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Personal Billing Hub</h1>
          <p className="text-sm text-gray-400">Manage your subscription, view usage, and download invoices.</p>
        </div>
        <div className="self-start md:self-auto px-4 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-blue-500/5 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
          Customer Portal
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
          <div className="relative z-10">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              Active Tier
            </span>
            <div className="mt-4">
              <span className="text-xl font-bold text-white uppercase tracking-wider">
                {subscription && subscription.status === "active" ? plan?.name : "Free Tier"}
              </span>
              <div className="mt-2">
                {subscription && subscription.status === "active" ? (
                  <span className="px-2 py-0.5 rounded text-[8px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                    ACTIVE
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[8px] font-black bg-white/5 text-gray-400 border border-white/10 uppercase tracking-widest">
                    NO PLAN
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
        
        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500"></div>
          <div className="relative z-10">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5 text-blue-400" />
              Lifetime Value
            </span>
            <div className="mt-4">
              <span className="text-xl font-bold text-white tracking-tight">${totalSpent.toFixed(2)}</span>
              <p className="text-[10px] text-gray-500 mt-1 font-mono">{successfulTxCount} successful payments</p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all duration-500"></div>
          <div className="relative z-10">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              Usage Summary
            </span>
            <div className="mt-4">
              <span className="text-xl font-bold text-white tracking-tight">78%</span>
              <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-purple-500 w-[78%]" />
              </div>
            </div>
          </div>
        </motion.div>
        
        <motion.div 
          whileHover={{ y: -4 }}
          className="glass-card p-6 flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500"></div>
          <div className="relative z-10">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Next Billing</span>
            <div className="mt-4">
              <span className="text-xl font-bold text-white tracking-wide">
                {subscription ? new Date(subscription.nextBillingDate).toLocaleDateString() : 'N/A'}
              </span>
              <p className="text-[10px] text-emerald-400 mt-1 font-bold">Auto-renew active</p>
            </div>
          </div>
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="px-6 py-5 border-b border-white/5 bg-white/[0.02]">
            <h2 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Service Configuration</h2>
          </div>
          <div className="p-4 md:p-6">
            {subscription && subscription.status === "active" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                     <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Plan Identification</p>
                     <p className="text-sm font-bold text-white uppercase">{plan?.name} Package</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                     <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Billing Interval</p>
                     <p className="text-sm font-bold text-white capitalize">Every {plan?.billingCycle}</p>
                  </div>
                </div>
                <div className="flex flex-col justify-center items-center p-8 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                   <h4 className="text-sm font-bold text-white mb-2 text-center">Need to modify your access?</h4>
                   <p className="text-xs text-gray-500 text-center mb-6">Upgrade your plan to unlock high-performance features.</p>
                   <Link to="/pricing" className="glow-btn w-full py-3.5 text-center rounded-xl text-xs font-black uppercase tracking-widest text-white">
                      Upgrade Now
                   </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 md:py-16">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-lg shadow-indigo-500/5">
                  <CreditCard className="w-8 h-8 text-gray-500" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Platform Access Restricted</h3>
                <p className="text-sm text-gray-400 mb-8 max-w-sm mx-auto px-4 leading-relaxed">You are currently on the legacy free tier. Activate a subscription to deploy production-ready bills.</p>
                <Link to="/pricing" className="glow-btn inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white uppercase tracking-widest">
                  Browse Premium Plans
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
            <h2 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Usage Log</h2>
          </div>
          <div className="p-6 space-y-6">
             {[
               { label: "API Calls", used: 1240, total: 5000, color: "bg-indigo-500" },
               { label: "Storage", used: 42, total: 100, color: "bg-purple-500" },
               { label: "Team Seats", used: 3, total: 5, color: "bg-emerald-500" }
             ].map((item, i) => (
                <div key={i} className="space-y-2">
                   <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                      <span className="text-gray-400">{item.label}</span>
                      <span className="text-white">{item.used} / {item.total}</span>
                   </div>
                   <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color}`} style={{ width: `${(item.used / item.total) * 100}%` }} />
                   </div>
                </div>
             ))}
             <div className="pt-4 mt-4 border-t border-white/5">
                <p className="text-[10px] text-gray-500 italic leading-relaxed">Usage resets in 12 days. Data may take up to 24 hours to sync per organization policy.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
