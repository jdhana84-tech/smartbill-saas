import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  User, 
  Shield, 
  Bell, 
  CreditCard, 
  Building2, 
  Key, 
  CheckCircle2, 
  Loader2, 
  ChevronRight,
  Monitor,
  FileText,
  LifeBuoy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import SupportTab from "../components/SupportTab";

type Tab = "profile" | "security" | "notifications" | "billing" | "organization" | "support";

export default function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const { user, token } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "support", label: "Support", icon: LifeBuoy },
  ];

  if (user?.role === "super_admin" || user?.role === "admin") {
    tabs.push({ id: "organization", label: "Organization", icon: Building2 });
  }

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Settings</h1>
        <p className="text-sm text-gray-400">Manage your account preferences and business settings.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Tabs Sidebar */}
        <div className="w-full lg:w-64 shrink-0">
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-4 lg:pb-0 custom-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`
                    flex items-center gap-4 px-5 py-4 rounded-xl text-sm font-bold transition-all whitespace-nowrap lg:w-full
                    ${activeTab === tab.id 
                      ? "bg-indigo-500/10 text-white shadow-[inset_0_0_0_1px_rgba(99,102,241,0.2)]" 
                      : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${activeTab === tab.id ? "text-indigo-400" : "text-gray-500"}`} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <ChevronRight className="hidden lg:block w-4 h-4 ml-auto text-indigo-500/50" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card overflow-hidden"
          >
            <div className="p-6 md:p-10 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-widest">{activeTab} Settings</h3>
                <p className="text-sm text-gray-500 mt-1">Update your {activeTab} information and preferences.</p>
              </div>
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="glow-btn text-white px-8 py-3 rounded-xl text-sm font-bold flex items-center gap-2 min-w-[140px] justify-center"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>

            <div className="p-6 md:p-10 space-y-10">
              {activeTab === "profile" && (
                <div className="space-y-8 max-w-2xl">
                  <div className="flex flex-col md:flex-row items-center gap-10">
                    <div className="w-24 h-24 rounded-3xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-xl relative group cursor-pointer">
                      <User className="w-10 h-10" />
                      <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Monitor className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="space-y-2 text-center md:text-left">
                      <h4 className="text-white font-bold">Profile Picture</h4>
                      <p className="text-xs text-gray-500 max-w-[200px]">PNG, JPG, or SVG up to 2MB. Recommended 256x256.</p>
                      <button className="text-xs font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">Change Photo</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Full Name</label>
                       <input type="text" defaultValue={user?.name} className="w-full glow-input rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Email Address</label>
                       <input type="email" defaultValue={user?.email} disabled className="w-full glow-input rounded-xl px-4 py-3 text-sm text-gray-400 focus:outline-none opacity-60 cursor-not-allowed" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                       <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Bio / Role Description</label>
                       <textarea rows={4} placeholder="Tell us a bit about your role..." className="w-full glow-input rounded-xl px-4 py-3 text-sm text-white focus:outline-none resize-none" defaultValue={`I am a ${user?.role} at SmartBill Platform.`} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "support" && (
                <div className="p-6 md:p-10">
                  <SupportTab token={token} />
                </div>
              )}

              {activeTab === "security" && (
                <div className="space-y-12">
                  <div className="space-y-6">
                    <h4 className="flex items-center gap-3 text-white font-bold">
                       <Key className="w-5 h-5 text-amber-400" />
                       Change Password
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Current Password</label>
                        <input type="password" placeholder="••••••••" className="w-full glow-input rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">New Password</label>
                        <input type="password" placeholder="••••••••" className="w-full glow-input rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Confirm New Password</label>
                        <input type="password" placeholder="••••••••" className="w-full glow-input rounded-xl px-4 py-3 text-sm text-white focus:outline-none" />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                        <Shield className="w-6 h-6 text-indigo-400" />
                      </div>
                      <div>
                        <h5 className="text-white font-bold">Two-Factor Authentication</h5>
                        <p className="text-sm text-gray-500 mt-1 max-w-md">Add an extra layer of security to your account by requiring a verification code from your mobile device.</p>
                      </div>
                    </div>
                    <button className="px-6 py-2.5 rounded-xl bg-indigo-500 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-colors">
                      Enable 2FA
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { title: "Email Notifications", desc: "Receive updates via your email address." },
                      { title: "Browser Notifications", desc: "Show real-time alerts in your browser window." },
                      { title: "Weekly Reports", desc: "Get a summary of your portal usage every Monday." },
                      { title: "Billing Alerts", desc: "Notifications about payments and invoices." },
                      { title: "Security Alerts", desc: "Alerts for new logins and password changes." },
                      { title: "Marketing Updates", desc: "New features and product announcements." },
                    ].map((pref, i) => (
                      <div key={i} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:border-indigo-500/20 transition-all">
                        <div>
                          <h6 className="text-white font-bold text-sm tracking-tight">{pref.title}</h6>
                          <p className="text-xs text-gray-500 mt-1">{pref.desc}</p>
                        </div>
                        <div className="w-12 h-6 rounded-full bg-white/10 relative cursor-pointer overflow-hidden border border-white/5">
                           <div className={`absolute left-1 top-1 bottom-1 w-4 h-4 rounded-full transition-all ${i % 2 === 0 ? 'bg-indigo-500 translate-x-6' : 'bg-gray-600'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "billing" && (
                <div className="space-y-12">
                   <div className="flex flex-col md:flex-row gap-6">
                     <div className="flex-1 p-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                           <CreditCard className="w-20 h-20" />
                        </div>
                        <h6 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Current Payment Method</h6>
                        <p className="text-xl font-bold text-white mb-1">•••• •••• •••• 4242</p>
                        <p className="text-sm text-gray-500">Expires 12/28</p>
                        <button className="mt-6 text-xs font-black text-white px-4 py-2 bg-indigo-500 rounded-lg shadow-lg hover:bg-indigo-400 transition-all uppercase tracking-widest">Update</button>
                     </div>
                     <div className="flex-1 p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col justify-center text-center">
                        <p className="text-gray-500 text-sm mb-4">Total spent this year</p>
                        <p className="text-4xl font-black text-white">$1,240.20</p>
                        <p className="text-xs text-indigo-400 font-bold mt-2 uppercase tracking-widest">+12% from last year</p>
                     </div>
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-white font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                        Billing History
                      </h4>
                      <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="flex items-center justify-between p-4 bg-white/[0.01] border border-white/5 rounded-xl hover:bg-white/[0.03] transition-all">
                             <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                 <FileText className="w-5 h-5" />
                               </div>
                               <div>
                                 <p className="text-sm font-bold text-white">SmartBill Subscription</p>
                                 <p className="text-[10px] text-gray-500 font-mono">Invoice #SB-2024-{1000 + i}</p>
                               </div>
                             </div>
                             <div className="text-right">
                               <p className="text-sm font-bold text-white">$24.00</p>
                               <p className="text-[10px] text-gray-500">Jan {i + 10}, 2024</p>
                             </div>
                          </div>
                        ))}
                      </div>
                   </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
