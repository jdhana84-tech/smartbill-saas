import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { CreditCard, Loader2, User, Calendar, CheckCircle2, XCircle, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SubscriptionRecord {
  _id: string;
  userId: {
    name: string;
    email: string;
  };
  planId: {
    name: string;
    price: number;
  };
  status: string;
  startDate: string;
  nextBillingDate: string;
}

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { token } = useAuth();

  useEffect(() => {
    fetchSubscriptions();
  }, [token]);

  const fetchSubscriptions = async () => {
    try {
      const res = await fetch("/api/subscriptions/all", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSubscriptions(data.subscriptions);
      }
    } catch (err) {
      console.error("Failed to fetch subscriptions", err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSubs = subscriptions.filter(s => 
    s.userId?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.userId?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.planId?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Loading subscription data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Active Subscriptions</h1>
          <p className="text-sm text-gray-400">Monitor all active recurring plans across the platform.</p>
        </div>
        
        <div className="relative w-full sm:w-64 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search subscriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glow-input rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none transition-all"
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Subscriber</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Plan</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Next Billing</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filteredSubs.map((sub, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={sub._id} 
                    className="hover:bg-white/[0.01] transition-colors group"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-indigo-500/20 transition-colors">
                          <User className="w-4 h-4 text-gray-400 group-hover:text-indigo-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white leading-none">{sub.userId?.name}</p>
                          <p className="text-[10px] text-gray-500 mt-1">{sub.userId?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-sm font-medium text-gray-300 capitalize">{sub.planId?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        {sub.status === 'active' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-400" />
                        )}
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border
                          ${sub.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}
                        `}>
                          {sub.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                        <Calendar className="w-3.5 h-3.5 opacity-50" />
                        {new Date(sub.nextBillingDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <span className="text-sm font-bold text-white">${sub.planId?.price || 0}</span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {filteredSubs.length === 0 && (
            <div className="py-20 text-center opacity-50">
              <CreditCard className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No matching subscriptions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
