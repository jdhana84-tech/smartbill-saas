import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  Building2, Plus, Search, Globe, Users, TrendingUp, Loader2, 
  Mail, X, CheckCircle2, ShieldAlert, Trash2, Edit2, 
  Ban, CheckCircle, ExternalLink, MapPin, Phone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Organization {
  _id: string;
  name: string;
  slug: string;
  industry: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  status: "active" | "suspended";
  ownerId: {
    _id: string;
    name: string;
    email: string;
  };
  analytics?: {
    userCount: number;
    activeSubs: number;
  };
  createdAt: string;
}

export default function Organizations() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string, name: string } | null>(null);
  const [toast, setToast] = useState<{ message: string, type: "success" | "error" } | null>(null);

  const { token } = useAuth();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    industry: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    ownerEmail: ""
  });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOrgs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/organizations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrgs(data.organizations);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to fetch organizations", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editingOrg ? `/api/organizations/${editingOrg._id}` : "/api/organizations";
      const method = editingOrg ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (res.ok) {
        showToast(editingOrg ? "Organization updated" : "Organization registered");
        setIsModalOpen(false);
        setEditingOrg(null);
        setFormData({
          name: "", slug: "", industry: "", email: "", 
          phone: "", website: "", address: "", ownerEmail: ""
        });
        fetchOrgs();
      } else {
        showToast(data.message || "Action failed", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/organizations/${deleteConfirm.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        showToast("Organization deleted");
        setDeleteConfirm(null);
        fetchOrgs();
      } else {
        const data = await res.json();
        showToast(data.message || "Deletion failed", "error");
      }
    } catch (err) {
      showToast("Connection error", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (org: Organization) => {
    const newStatus = org.status === "active" ? "suspended" : "active";
    try {
      const res = await fetch(`/api/organizations/${org._id}/status`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        showToast(`Organization ${newStatus}`);
        fetchOrgs();
      }
    } catch (err) {
      showToast("Failed to update status", "error");
    }
  };

  const filteredOrgs = orgs.filter(o => {
    const matchesSearch = o.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          o.slug.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading && orgs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Loading platform index...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Organization Management</h1>
          <p className="text-sm text-gray-400 italic font-medium">Multi-tenant enterprise directory and fleet control.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 glow-input rounded-xl text-sm"
            />
          </div>
          <button 
            onClick={() => {
              setEditingOrg(null);
              setFormData({ name: "", slug: "", industry: "", email: "", phone: "", website: "", address: "", ownerEmail: "" });
              setIsModalOpen(true);
            }}
            className="glow-btn text-white px-6 py-2.5 rounded-xl text-sm font-black flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Register Org
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredOrgs.map((org) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={org._id} 
              className={`glass-card p-6 group relative overflow-hidden border ${org.status === 'suspended' ? 'border-rose-500/30 grayscale-[0.8]' : 'border-white/5 shadow-2xl'}`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 ${org.status === 'active' ? 'bg-indigo-500/5' : 'bg-rose-500/5'} rounded-full blur-[40px] pointer-events-none`}></div>
              
              <div className="flex items-start justify-between mb-6">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br border flex items-center justify-center shadow-inner transition-all duration-500 
                  ${org.status === 'active' 
                    ? 'from-indigo-500/20 to-purple-600/20 border-indigo-500/20 text-indigo-400 group-hover:from-indigo-500 group-hover:to-purple-600 group-hover:text-white' 
                    : 'from-rose-500/20 to-orange-600/20 border-rose-500/20 text-rose-400'}`}
                >
                  <Building2 className="w-7 h-7 transition-colors" />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2.5 py-0.5 rounded-lg border text-[9px] font-black uppercase tracking-widest leading-none
                    ${org.status === 'active' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}
                  >
                    {org.status}
                  </span>
                  {org.analytics && (
                    <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold">
                       <TrendingUp className="w-3 h-3 text-emerald-400/50" />
                       LIFETIME DASH
                    </div>
                  )}
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-0.5 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{org.name}</h3>
              <p className="text-xs text-gray-500 font-mono mb-6">{org.slug}.smartbill.cloud</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                 <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-tighter mb-1">Users</p>
                    <p className="text-lg font-bold text-white">{org.analytics?.userCount || 0}</p>
                 </div>
                 <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-tighter mb-1">Active Subs</p>
                    <p className="text-lg font-bold text-indigo-400">{org.analytics?.activeSubs || 0}</p>
                 </div>
              </div>

              <div className="space-y-2 text-xs mb-8">
                 <div className="flex items-center gap-2 text-gray-400">
                    <Mail className="w-3.5 h-3.5 opacity-50" />
                    <span className="truncate">{org.email || 'N/A'}</span>
                 </div>
                 <div className="flex items-center gap-2 text-gray-400">
                    <Users className="w-3.5 h-3.5 opacity-50" />
                    <span className="truncate">Admin: {org.ownerId?.name || 'Unassigned'}</span>
                 </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditingOrg(org);
                    setFormData({
                      name: org.name,
                      slug: org.slug,
                      industry: org.industry,
                      email: org.email || "",
                      phone: org.phone || "",
                      website: org.website || "",
                      address: org.address || "",
                      ownerEmail: org.ownerId?.email || ""
                    });
                    setIsModalOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-3 h-3" />
                  Edit
                </button>
                <button 
                  onClick={() => toggleStatus(org)}
                  className={`p-2.5 rounded-lg border text-xs transition-all 
                    ${org.status === 'active' 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white'}`}
                  title={org.status === 'active' ? 'Suspend' : 'Activate'}
                >
                  {org.status === 'active' ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setDeleteConfirm({ id: org._id, name: org.name })}
                  className="p-2.5 rounded-lg bg-white/5 border border-white/5 text-gray-400 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Register/Edit Organization Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl glass-card p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                  <Building2 className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{editingOrg ? 'Update Organization' : 'Register New Tenant'}</h2>
                  <p className="text-sm text-gray-400">Initialize a new secure enterprise environment.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Company Name</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Acme Corp"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-3 glow-input rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Company Slug</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. acme-corp"
                      value={formData.slug}
                      onChange={(e) => setFormData({...formData, slug: e.target.value})}
                      className="w-full px-4 py-3 glow-input rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Commercial Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input 
                        required
                        type="email" 
                        placeholder="contact@acme.com"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full pl-11 pr-4 py-3 glow-input rounded-xl text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Industry</label>
                    <select 
                      value={formData.industry}
                      onChange={(e) => setFormData({...formData, industry: e.target.value})}
                      className="w-full px-4 py-3 glow-input rounded-xl text-sm appearance-none bg-[#0a0a0a]"
                    >
                      <option value="">Select Industry</option>
                      <option value="SaaS">SaaS / Technology</option>
                      <option value="Fintech">Fintech</option>
                      <option value="Marketing">Marketing Agency</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Retail">Retail / E-commerce</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Owner Email (Root Admin)</label>
                    <input 
                      required
                      type="email" 
                      placeholder="admin@acme.com"
                      value={formData.ownerEmail}
                      onChange={(e) => setFormData({...formData, ownerEmail: e.target.value})}
                      className="w-full px-4 py-3 glow-input rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Support Website</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input 
                        type="url" 
                        placeholder="https://acme.com"
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                        className="w-full pl-11 pr-4 py-3 glow-input rounded-xl text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-4 rounded-xl border border-white/5 text-gray-400 font-bold hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-[2] glow-btn text-white font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingOrg ? 'Update Platform' : 'Initialize Organization')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-sm glass-card border-rose-500/30 p-8 text-center"
            >
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/20">
                <Trash2 className="w-8 h-8 text-rose-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Delete Tenant?</h2>
              <p className="text-sm text-gray-400 mb-8">
                Strict Warning: Deleting <span className="font-bold text-white">{deleteConfirm.name}</span> will unlink all associated users and data.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-3 rounded-xl border border-white/5 text-gray-500 font-bold"
                >
                  Back
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-8 right-8 z-[100] px-6 py-3 rounded-xl border shadow-2xl flex items-center gap-3
              ${toast.type === "success" 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                : "bg-rose-500/10 border-rose-500/20 text-rose-400"}
            `}
          >
            {toast.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            <span className="text-sm font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
