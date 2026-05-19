import { useState, useEffect } from "react";
import { Check, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { motion } from "motion/react";

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  billingCycle: string;
}

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
  
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/plans")
      .then((res) => res.json())
      .then((data) => {
        const sortedPlans = (data.plans || []).sort((a: Plan, b: Plan) => a.price - b.price);
        setPlans(sortedPlans);
      })
      .catch((err) => console.error("Error fetching plans:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubscribe = async (plan: Plan) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setProcessingPlanId(plan.id);
    setError("");

    try {
      const res = await fetch("/api/subscriptions/pay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ planId: plan.id })
      });

      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || "Payment failed");

      setTimeout(() => {
        navigate("/payment/success");
      }, 500);

    } catch (err: any) {
      setError(err.message || "Something went wrong during checkout.");
      setProcessingPlanId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 sm:py-16">
        <div className="text-center max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="h-4 bg-white/10 rounded w-24 mx-auto mb-4 animate-pulse"></div>
          <div className="h-10 bg-white/10 rounded w-2/3 mx-auto mb-4 animate-pulse"></div>
          <div className="h-6 bg-white/10 rounded w-3/4 mx-auto animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-96 bg-white/5 rounded-3xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 sm:py-24 overflow-hidden relative min-h-screen lg:px-4">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      <div className="text-center max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Subscription Management
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase"
        >
          Scale your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 neon-text">operations</span>
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 text-lg leading-8 text-gray-400 px-4 max-w-2xl mx-auto font-medium"
        >
          Simple, transparent pricing that grows with your business. All plans include core billing infrastructure and security by design.
        </motion.p>
      </div>
      
      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 max-w-xl mx-auto bg-red-500/10 text-red-400 px-4 py-3 rounded-xl border border-red-500/30 text-center font-medium shadow-[0_0_15px_rgba(239,68,68,0.2)]"
        >
          {error}
        </motion.div>
      )}

      <div className="mt-16 sm:mt-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto items-center">
          {plans.map((plan, index) => {
            const isPopular = plan.name.toLowerCase() === 'pro' || (plans.length === 2 && index === 1) || (plans.length === 3 && index === 1);
            return (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                key={plan.id}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className={`flex flex-col justify-between rounded-3xl p-8 xl:p-10 transition-all duration-500 relative ${
                  isPopular 
                    ? 'bg-gradient-to-b from-[#1e1b4b] to-[#0f172a] shadow-[0_0_50px_rgba(99,102,241,0.4)] ring-2 ring-indigo-500 scale-100 md:scale-105 z-10' 
                    : 'glass-card hover:bg-white/[0.06] hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-5 left-0 right-0 mx-auto w-40 flex items-center justify-center gap-1 bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-1.5 rounded-full text-sm font-bold text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]">
                    <Sparkles className="w-4 h-4" />
                    MOST POPULAR
                  </div>
                )}
                <div>
                  <div className="flex items-center justify-between gap-x-4">
                    <h3 className={`text-2xl font-bold leading-8 ${isPopular ? 'text-indigo-400 neon-text' : 'text-white'}`}>
                      {plan.name}
                    </h3>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-gray-400">
                    Perfect for growing teams needing {plan.name.toLowerCase()} edge functionality.
                  </p>
                  <div className="mt-8 flex items-baseline gap-x-1">
                    <span className="text-5xl font-extrabold tracking-tight text-white">${plan.price.toFixed(0)}</span>
                    <span className="text-sm font-bold leading-6 text-gray-500 font-mono">/{plan.billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-8"></div>
                  <ul role="list" className="space-y-4 text-sm leading-6 text-gray-300">
                    {plan.features.map((feature, featureIdx) => (
                      <li key={featureIdx} className="flex gap-x-3 items-center">
                        <div className={`flex-none rounded-full p-0.5 ${isPopular ? 'bg-indigo-500/20 text-indigo-400' : 'bg-white/10 text-gray-400'}`}>
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-10 space-y-4">
                  <button 
                    onClick={() => handleSubscribe(plan)}
                    disabled={processingPlanId === plan.id}
                    className={`w-full py-4 text-sm font-bold rounded-xl transition-all duration-300 flex items-center justify-center ${
                      isPopular 
                        ? 'glow-btn text-white' 
                        : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {processingPlanId === plan.id ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      `Get started with ${plan.name}`
                    )}
                  </button>
                  <p className="text-xs text-center text-gray-500 font-mono">Secure 256-bit payment processing</p>
                </div>
              </motion.div>
            );
          })}
          {plans.length === 0 && !isLoading && (
            <div className="col-span-full py-20 text-center glass-card border-dashed">
              <div className="mx-auto w-20 h-20 bg-white/5 rounded-2xl flex items-center justify-center shadow-inner mb-6 border border-white/10">
                <span className="text-4xl filter grayscale opacity-50">💸</span>
              </div>
              <h3 className="text-xl font-bold text-white">No plans configured</h3>
              <p className="mt-2 text-gray-400">Admin needs to configure available pricing packages.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
