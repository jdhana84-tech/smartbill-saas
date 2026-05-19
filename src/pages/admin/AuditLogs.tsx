import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { FileText, Loader2, Shield, Calendar, User, Search, Clock, Filter, AlertCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AuditLog {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  action: string;
  details: string;
  createdAt: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const { token } = useAuth();

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/enterprise/activity-logs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [token]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.userId?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = actionFilter === "all" || log.action.includes(actionFilter);
    
    return matchesSearch && matchesAction;
  });

  const getActionColor = (action: string) => {
    if (action.includes('DELETED') || action.includes('SUSPENDED')) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    if (action.includes('CREATED') || action.includes('ACTIVATED') || action.includes('WELCOME')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (action.includes('LOGIN') || action.includes('SIGNUP')) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    if (action.includes('ROLE') || action.includes('PLAN')) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-white/5 text-gray-400 border-white/10';
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium tracking-wide">Fetching audit history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white focus:outline-none">Audit Logs</h1>
            <div className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-400 uppercase tracking-widest leading-none mt-1">
              Live History
            </div>
          </div>
          <p className="text-sm text-gray-400">Track all platform activity and system changes for compliance and security.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative flex-1 sm:w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Filter by user or detail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 glow-input rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl">
             <Filter className="w-4 h-4 text-gray-500" />
             <select 
               value={actionFilter}
               onChange={(e) => setActionFilter(e.target.value)}
               className="bg-transparent text-sm text-gray-300 focus:outline-none cursor-pointer pr-2"
             >
               <option value="all">All Actions</option>
               <option value="USER">User Related</option>
               <option value="ROLE">Role Changes</option>
               <option value="PLAN">Pricing Plans</option>
               <option value="LOGIN">Auth Events</option>
             </select>
          </div>

          <button 
            onClick={fetchLogs}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all active:rotate-180 duration-500"
            title="Refresh Logs"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden border border-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Timestamp</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Identity</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Event Action</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Event Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence mode="popLayout">
                {filteredLogs.map((log, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(idx * 0.02, 0.5) }}
                    key={log._id} 
                    className="hover:bg-white/[0.01] transition-colors group"
                  >
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-xs text-white font-mono font-bold">
                          <Clock className="w-3.5 h-3.5 opacity-50 text-indigo-400" />
                          {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                        <div className="text-[10px] text-gray-500 font-medium ml-5">
                          {new Date(log.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 shadow-inner group-hover:border-indigo-500/30 transition-all">
                          <User className="w-5 h-5 text-gray-500 group-hover:text-indigo-400 transition-colors" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white leading-none group-hover:text-indigo-400 transition-colors">{log.userId?.name || 'System Auto'}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] text-gray-500 font-mono">{log.userId?.email || 'automated@system.io'}</span>
                            {log.userId?.role && (
                              <span className="text-[8px] px-1 px-y-0.5 rounded bg-white/5 border border-white/10 text-gray-500 uppercase font-black tracking-tighter">
                                {log.userId.role}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm ${getActionColor(log.action)}`}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-start gap-2 max-w-md">
                        <p className="text-sm text-gray-300 font-medium leading-relaxed">
                          {log.details}
                        </p>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredLogs.length === 0 && (
            <div className="py-32 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                <FileText className="w-10 h-10 text-gray-700" />
              </div>
              <p className="text-sm font-black text-gray-500 uppercase tracking-[0.3em] mb-2">No Records Found</p>
              <p className="text-xs text-gray-600">Try adjusting your filters or search query</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
