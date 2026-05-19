import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { CreditCard, Zap, Calendar, RefreshCw, CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

interface SubscriptionDetails {
  subscription: any;
  plan: any;
  transactions: any[];
}

export default function UserSubscriptions() {
  const [data, setData] = useState<SubscriptionDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchSub = async () => {
      try {
        const res = await fetch("/api/subscriptions/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const d = await res.json();
          setData(d);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSub();
  }, [token]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Retrieving subscription status...</p>
      </div>
    );
  }

  const { subscription, plan } = data || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">My Subscription</h1>
        <p className="text-sm text-gray-400">View and manage your current platform access and billing cycle.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Plan Card */}
          <div className="glass-card p-8 md:p-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
              <div className="flex items-center gap-6">
                 <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
                    <Zap className="w-8 h-8" />
                 </div>
                 <div>
                    <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Current Active Plan</h2>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tight">
                        {subscription?.status === 'active' ? plan?.name : 'Free Tier'}
                    </h3>
                 </div>
              </div>
              <div className="flex flex-col items-end">
                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border mb-2
                   ${subscription?.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-gray-500 border-white/10'}
                `}>
                  {subscription?.status || 'No Active Subscription'}
                </span>
                <p className="text-sm text-gray-500 font-medium">Billed {plan?.billingCycle || 'monthly'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-y border-white/5">
              <div className="space-y-1">
                 <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Monthly Cost</p>
                 <p className="text-xl font-bold text-white">${plan?.price?.toFixed(2) || '0.00'}</p>
              </div>
              <div className="space-y-1">
                 <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Member Since</p>
                 <p className="text-xl font-bold text-white">
                    {subscription ? new Date(subscription.startDate).toLocaleDateString() : 'N/A'}
                 </p>
              </div>
              <div className="space-y-1">
                 <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Next Renewal</p>
                 <p className="text-xl font-bold text-emerald-400">
                    {subscription ? new Date(subscription.nextBillingDate).toLocaleDateString() : 'N/A'}
                 </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
               <Link to="/pricing" className="glow-btn px-8 py-3.5 rounded-xl text-sm font-bold text-white flex items-center gap-2">
                 Change Plan <RefreshCw className="w-4 h-4" />
               </Link>
               <button className="px-8 py-3.5 rounded-xl bg-white/5 border border-white/10 text-sm font-bold text-gray-400 hover:bg-white/10 hover:text-white transition-all">
                 Cancel Subscription
               </button>
            </div>
          </div>

          {/* Features Included */}
          <div className="glass-card p-8">
             <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-widest">Plan Features</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Unlimited Invoice Generation",
                  "Advanced Revenue Analytics",
                  "Team Management (Up to 5 members)",
                  "Priority Support Access",
                  "Custom Branding & Logos",
                  "API Access for Integrations"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
                     <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                     <span className="text-sm text-gray-400 font-medium">{feature}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        <div className="space-y-8">
           <div className="glass-card p-6">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 border-b border-white/5 pb-4">Payment Method</h3>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-600/10 border border-indigo-500/20">
                 <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <CreditCard className="w-6 h-6" />
                 </div>
                 <div>
                    <p className="text-sm font-bold text-white">•••• 4242</p>
                    <p className="text-[10px] text-gray-500 uppercase font-black">VISA · EXP 12/28</p>
                 </div>
                 <button className="ml-auto text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300">Edit</button>
              </div>
           </div>

           <div className="glass-card p-6">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 border-b border-white/5 pb-4">Quick Stats</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 font-medium">Utilization</span>
                    <span className="text-white font-bold">78%</span>
                 </div>
                 <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 w-[78%]" />
                 </div>
                 <p className="text-[10px] text-gray-500 leading-relaxed">Your usage is approaching the limit for the current cycle. Consider upgrading for uninterrupted service.</p>
              </div>
           </div>

           <Link to="/invoices" className="glass-card p-6 flex items-center justify-between group hover:bg-white/5 transition-all">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Billing History</h3>
                <p className="text-xs text-gray-500 mt-1">View past invoices & receipts</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
           </Link>
        </div>
      </div>
    </div>
  );
}
