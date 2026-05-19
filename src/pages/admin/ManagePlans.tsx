import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../../components/ui/Card";
import { Edit2, Trash2, Plus } from "lucide-react";
import { CardSkeleton } from "../../components/ui/Skeleton";
import { motion } from "motion/react";

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  billingCycle: "monthly" | "yearly";
}

export default function ManagePlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useAuth();
  
  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    features: "",
    billingCycle: "monthly" as "monthly" | "yearly"
  });

  const fetchPlans = () => {
    setIsLoading(true);
    fetch("/api/plans")
      .then((res) => res.json())
      .then((data) => setPlans(data.plans || []))
      .catch(() => setError("Failed to load plans"))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleEdit = (plan: Plan) => {
    setIsEditing(true);
    setCurrentPlanId(plan.id);
    setFormData({
      name: plan.name,
      price: plan.price.toString(),
      features: plan.features.join(", "),
      billingCycle: plan.billingCycle
    });
  };

  const handleCreateNew = () => {
    setIsEditing(true);
    setCurrentPlanId(null);
    setFormData({
      name: "",
      price: "",
      features: "",
      billingCycle: "monthly"
    });
  };

  const handleCancelEditing = () => {
    setIsEditing(false);
    setCurrentPlanId(null);
    setError("");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    
    try {
      const res = await fetch(`/api/plans/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (!res.ok) throw new Error("Failed to delete plan");
      
      fetchPlans();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Prepare Data
    const payload = {
      name: formData.name,
      price: Number(formData.price),
      features: formData.features.split(",").map(f => f.trim()).filter(f => f),
      billingCycle: formData.billingCycle
    };

    try {
      const url = currentPlanId ? `/api/plans/${currentPlanId}` : "/api/plans";
      const method = currentPlanId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Operation failed");

      setIsEditing(false);
      fetchPlans();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-gray-200">
          <div>
            <div className="h-8 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Manage Pricing Plans</h1>
          <p className="text-sm text-gray-400">Create and configure subscription tiers for your users.</p>
        </div>
        {!isEditing && (
          <button 
            onClick={handleCreateNew} 
            className="flex items-center gap-2 glow-btn text-white px-6 py-3 rounded-xl font-bold text-sm shadow-indigo-500/20"
          >
            <Plus className="w-5 h-5" />
            Create Plan
          </button>
        )}
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-500/10 text-red-400 px-4 py-3 rounded-xl text-sm font-medium border border-red-500/30 shadow-lg"
        >
          {error}
        </motion.div>
      )}

      {isEditing ? (
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="glass-card max-w-2xl mx-auto overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="p-6 border-b border-white/5 bg-white/[0.02]">
            <h3 className="text-lg font-bold text-white">{currentPlanId ? "Edit Subscription Plan" : "Create New Subscription Plan"}</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Plan Name</label>
                <input 
                  required 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full glow-input rounded-xl text-white px-4 py-3 text-sm transition-all focus:outline-none" 
                  placeholder="e.g., Pro Plan"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Price (USD)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                    <input 
                      required 
                      type="number" 
                      step="0.01"
                      value={formData.price}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                      className="w-full glow-input rounded-xl text-white pl-8 pr-4 py-3 text-sm transition-all focus:outline-none font-mono" 
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Billing Cycle</label>
                  <select 
                    value={formData.billingCycle}
                    onChange={e => setFormData({...formData, billingCycle: e.target.value as any})}
                    className="w-full glow-input rounded-xl text-white px-4 py-3 text-sm bg-[#0B1220] transition-all focus:outline-none cursor-pointer"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Features</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.features}
                  onChange={e => setFormData({...formData, features: e.target.value})}
                  className="w-full glow-input rounded-xl text-white px-4 py-3 text-sm transition-all focus:outline-none font-mono resize-none" 
                  placeholder="Unlimited users, 500GB Storage, Priority Support"
                />
                <p className="text-[10px] text-gray-500 mt-2 font-medium">Separate multiple features by comma.</p>
              </div>
            </div>
            <div className="p-6 flex gap-4 justify-end bg-white/[0.01] border-t border-white/5">
              <button 
                type="button" 
                onClick={handleCancelEditing}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="glow-btn text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-indigo-500/20"
              >
                {currentPlanId ? "Update Plan" : "Create Plan"}
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map(plan => (
            <motion.div 
              layout
              key={plan.id} 
              className="glass-card flex flex-col hover:shadow-2xl hover:shadow-indigo-500/10 transition-all group overflow-hidden relative"
            >
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-[40px] pointer-events-none group-hover:bg-indigo-500/10 transition-colors"></div>
              <div className="flex-1 p-6 z-10">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{plan.name}</h3>
                  <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-3 py-1 text-[10px] font-black text-indigo-400 border border-indigo-500/20 uppercase tracking-widest whitespace-nowrap">
                    {plan.billingCycle}
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-black text-white tracking-tighter">${plan.price}</span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">/{plan.billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                </div>
                
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Included Features</p>
                  <ul className="space-y-3 text-sm text-gray-400">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex gap-3 items-start">
                        <svg className="h-4 w-4 shrink-0 text-indigo-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="p-4 bg-white/[0.02] border-t border-white/5 flex gap-3 relative z-10">
                <button 
                  onClick={() => handleEdit(plan)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Plan
                </button>
                <button 
                  onClick={() => handleDelete(plan.id)}
                  className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all border border-red-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
          {plans.length === 0 && (
            <div className="col-span-full py-20 text-center glass-card border-dashed border-white/10">
              <div className="mx-auto w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center shadow-inner mb-6 border border-white/10">
                <Plus className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No plans created</h3>
              <p className="text-sm text-gray-400 max-w-sm mx-auto px-4 leading-relaxed tracking-tight">Get started by creating your first subscription plan to offer to your customers.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
