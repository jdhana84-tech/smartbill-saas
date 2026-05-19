import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Shield, 
  CreditCard, 
  Zap, 
  LineChart as ChartIcon, 
  Users, 
  FileText, 
  ChevronRight, 
  CheckCircle2, 
  Star,
  ArrowRight,
  TrendingUp,
  Activity,
  Lock
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, Tooltip } from "recharts";
import { useAuth } from "../context/AuthContext";

const performanceData = [
  { name: "Mon", value: 400 },
  { name: "Tue", value: 300 },
  { name: "Wed", value: 600 },
  { name: "Thu", value: 800 },
  { name: "Fri", value: 500 },
  { name: "Sat", value: 900 },
  { name: "Sun", value: 1000 },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-[#0B1220] -mt-32 pt-32">
      {/* 1. Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-16 px-4 overflow-hidden">
        {/* Animated Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8">
              <Zap className="w-4 h-4" />
              Revolutionizing SaaS Billing
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white tracking-tight leading-[1.1] mb-8">
              Manage Subscriptions <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 neon-text">
                & Billing Like a Pro
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
              SmartBill helps you manage users, subscriptions, invoices and analytics in one powerful SaaS dashboard. Built for scale, designed for speed.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link to="/signup" className="glow-btn px-10 py-5 rounded-2xl text-white font-bold text-lg flex items-center gap-2 group w-full sm:w-auto text-center justify-center">
              Get Started Now
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/dashboard" className="px-10 py-5 rounded-2xl border border-white/10 bg-white/5 text-white font-bold text-lg hover:bg-white/10 transition-all w-full sm:w-auto text-center justify-center">
              View Dashboard
            </Link>
          </motion.div>
        </div>

        {/* Hero Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="mt-20 max-w-6xl mx-auto px-4"
        >
          <div className="glass-card p-4 md:p-8 rounded-t-3xl border-b-0 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {[
                { label: "Revenue", value: "$42,500", icon: TrendingUp, color: "text-indigo-400" },
                { label: "Active Users", value: "1,240", icon: Users, color: "text-purple-400" },
                { label: "Stability", value: "99.9%", icon: Activity, color: "text-emerald-400" }
              ].map((kpi, i) => (
                <div key={i} className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                    <span className="text-gray-400 text-sm font-medium">{kpi.label}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{kpi.value}</div>
                </div>
              ))}
            </div>
            <div className="h-64 md:h-96 w-full bg-white/[0.02] rounded-2xl border border-white/5 p-6">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 2. Features Section */}
      <section className="py-24 px-4 bg-[#0F172A]/50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-[0.2em] mb-4 text-center">Features</h2>
            <p className="text-4xl md:text-5xl font-bold text-white">Everything you need to <br /><span className="text-gray-500">manage your SaaS business.</span></p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Role-Based Access", desc: "Granular control over what your team can see and edit with flexible role systems.", icon: Shield },
              { title: "Subscription Management", desc: "Full lifecycle management of your customer plans, upgrades, and cancellations.", icon: CreditCard },
              { title: "Invoice Generation", desc: "Automated professional PDF invoices sent to your customers on every successful payment.", icon: FileText },
              { title: "Deep Analytics", desc: "Get real insights into your MRR, churn, and user growth with interactive charts.", icon: ChartIcon },
              { title: "Secure Auth", desc: "Enterprise-grade authentication system ensuring your business data stays protected.", icon: Zap },
              { title: "Admin Control", desc: "A powerful backend interface to manage your plans, users, and platform settings.", icon: Users },
            ].map((feature, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -8 }}
                className="glass-card p-8 rounded-3xl hover:bg-white/[0.04]"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6 border border-indigo-500/20 group-hover:bg-indigo-500 transition-all duration-300">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section className="py-24 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 w-full">
              <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-[0.2em] mb-4 text-center lg:text-left">The Process</h2>
              <p className="text-4xl md:text-5xl font-bold text-white mb-12 text-center lg:text-left">Simple workflow to <br />get you started.</p>
              
              <div className="space-y-12">
                {[
                  { step: "01", title: "Create Your Account", desc: "Sign up in seconds and join our high-growth platform. No strings attached." },
                  { step: "02", title: "Set Up Your Plans", desc: "Define your pricing strategy and create subscription plans that fit your business model." },
                  { step: "03", title: "Grow Your Business", desc: "Track performance, manage users, and scale your operations with SmartBill." },
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 relative">
                    {i !== 2 && <div className="absolute top-16 left-[23px] bottom-[-24px] w-0.5 bg-gradient-to-b from-indigo-500/50 to-transparent"></div>}
                    <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold shrink-0 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-gray-400 max-w-md">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 relative w-full">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[400px] md:h-[400px] bg-indigo-500/10 rounded-full blur-[100px]"></div>
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="glass-card p-4 rounded-3xl relative z-10 border-white/20 shadow-2xl"
              >
                <div className="rounded-2xl overflow-hidden shadow-inner">
                  <div className="bg-gray-800 p-3 flex gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                  </div>
                  <div className="bg-[#0B1220] p-8 min-h-[300px] flex flex-col justify-center items-center">
                    <CheckCircle2 className="w-16 h-16 text-indigo-500 mb-6 animate-bounce" />
                    <h4 className="text-2xl font-bold text-white mb-2 text-center">Setup Complete</h4>
                    <p className="text-gray-400 text-center">Your billing infrastructure is now fully production-ready.</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pricing Preview Section */}
      <section id="pricing" className="py-24 px-4 bg-[#0F172A]/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-sm font-bold text-indigo-400 uppercase tracking-[0.2em] mb-4 text-center"
            >
              Pricing Preview
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-white mb-6"
            >
              Designed for every stage.
            </motion.p>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-gray-400 max-w-2xl mx-auto"
            >
              From startups to multi-billion dollar enterprises, we have a plan that fits your growth trajectory perfectly. Log in to activate your platform access.
            </motion.p>
            
            {!isAuthenticated && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-6 flex items-center justify-center gap-2 text-amber-500/80 text-[10px] font-black uppercase tracking-[0.2em] py-2 px-4 bg-amber-500/5 rounded-full border border-amber-500/10 w-fit mx-auto"
              >
                <Lock className="w-3 h-3" />
                Login required for subscription activation
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-8">
             {/* Basic Plan */}
             <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -10 }}
                className="glass-card p-10 rounded-[2.5rem] flex flex-col hover:bg-white/[0.04] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] group transition-all duration-300 relative"
              >
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">Basic</h3>
                  <div className="text-4xl font-extrabold text-white mb-6">$29<span className="text-sm text-gray-500 font-medium">/mo</span></div>
                  <ul className="space-y-4 mb-10">
                    {[
                      "Up to 1,000 customers",
                      "Core billing API access",
                      "Standard dashboard",
                      "Email support"
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-gray-400 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link 
                  to={isAuthenticated ? "/pricing" : "/login"} 
                  className={`w-full py-4 text-center rounded-2xl font-bold border transition-all duration-300 ${
                    isAuthenticated 
                    ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white" 
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }`}
                >
                  {isAuthenticated ? "Select Plan" : "Get Started"}
                </Link>
             </motion.div>

             {/* Pro Plan */}
             <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="glass-card p-10 rounded-[2.5rem] flex flex-col bg-[#1e1b4b]/40 border-indigo-500/50 scale-100 md:scale-105 z-10 shadow-[0_0_50px_rgba(99,102,241,0.2)] relative group overflow-hidden transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] uppercase font-black px-4 py-1.5 rounded-full tracking-widest shadow-[0_0_15px_rgba(99,102,241,0.5)]">Most Popular</div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-indigo-400 neon-text mb-2">Pro</h3>
                  <div className="text-4xl font-extrabold text-white mb-6">$99<span className="text-sm text-gray-500 font-medium">/mo</span></div>
                  <ul className="space-y-4 mb-10">
                    {[
                      "Unlimited customers",
                      "Full analytics engine",
                      "Advanced roles system",
                      "Priority 24/7 support",
                      "Custom branding"
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-gray-200 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link 
                  to={isAuthenticated ? "/pricing" : "/login"} 
                  className="glow-btn w-full py-4 text-center rounded-2xl text-white font-bold shadow-lg shadow-indigo-500/20"
                >
                  {isAuthenticated ? "Get Pro Access" : "Login to Subscribe"}
                </Link>
             </motion.div>

             {/* Enterprise Plan */}
             <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ y: -10 }}
                className="glass-card p-10 rounded-[2.5rem] flex flex-col hover:bg-white/[0.04] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] group transition-all duration-300"
              >
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">Enterprise</h3>
                  <div className="text-4xl font-extrabold text-white mb-6">$499<span className="text-sm text-gray-500 font-medium">/mo</span></div>
                  <ul className="space-y-4 mb-10">
                    {[
                      "Custom integrations",
                      "High-volume discount",
                      "24/7 account manager",
                      "Dedicated server",
                      "SLA guarantees"
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-gray-400 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link 
                  to={isAuthenticated ? "/pricing" : "/login"} 
                  className={`w-full py-4 text-center rounded-2xl font-bold border transition-all duration-300 ${
                    isAuthenticated 
                    ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white" 
                    : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                  }`}
                >
                  {isAuthenticated ? "Contact Sales" : "Learn More"}
                </Link>
             </motion.div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-[0.2em] mb-4 text-center">Success Stories</h2>
            <p className="text-4xl md:text-5xl font-bold text-white">Loved by modern <br /><span className="text-gray-500">product teams everywhere.</span></p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: "Sarah J.", role: "Founder @ Nexa", feedback: "SmartBill transformed our billing process from a nightmare to a total breeze. The dashboard is just stunning." },
              { name: "Michael K.", role: "CTO @ Flux", feedback: "The analytics engine gives us insights we didn't even know we had. Best engineering decision this year." },
              { name: "Alex R.", role: "PM @ Orbit", feedback: "Our developers integrated the entire system in less than a day. The documentation and UX are top-notch." },
            ].map((t, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                className="glass-card p-8 rounded-[2rem] border-white/5 flex flex-col relative"
              >
                <div className="flex gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 fill-indigo-500 text-indigo-500" />)}
                </div>
                <p className="text-gray-200 text-lg italic leading-relaxed mb-8 flex-1">"{t.feedback}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600"></div>
                  <div>
                    <h4 className="text-white font-bold">{t.name}</h4>
                    <p className="text-gray-500 text-xs font-mono uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Dashboard Preview (Call to Action) */}
      <section className="py-32 px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] md:w-[800px] md:h-[800px] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none"></div>
        <div className="max-w-4xl mx-auto glass-card p-12 md:p-20 rounded-[3rem] text-center relative z-10 border-indigo-500/30 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none"></div>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">Ready to automate your billing?</h2>
          <p className="text-xl text-gray-400 mb-12">Join 10,000+ companies who trust SmartBill for their mission-critical billing infrastructure.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to="/signup" className="glow-btn px-12 py-5 rounded-2xl text-white font-extrabold text-lg flex items-center gap-2 group">
              Start Your Free Trial
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <p className="mt-8 text-gray-500 text-sm font-medium">No credit card required • Unlimited 14-day trial</p>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="py-16 px-4 border-t border-white/5 relative bg-[#0B1220]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
               <span className="text-white font-bold text-lg leading-none">SB</span>
             </div>
             <span className="font-bold text-2xl text-white tracking-tight">SmartBill</span>
          </div>

          <nav className="flex flex-wrap justify-center gap-x-10 gap-y-4">
             <Link to="/" className="text-sm font-medium text-gray-500 hover:text-white transition-colors">Features</Link>
             <Link to="/pricing" className="text-sm font-medium text-gray-500 hover:text-white transition-colors">Pricing</Link>
             <Link to="/dashboard" className="text-sm font-medium text-gray-500 hover:text-white transition-colors">Dashboard</Link>
             <a href="#" className="text-sm font-medium text-gray-500 hover:text-white transition-colors">Documentation</a>
             <a href="#" className="text-sm font-medium text-gray-500 hover:text-white transition-colors">Contact</a>
          </nav>

          <div className="text-gray-500 text-xs font-mono uppercase tracking-[0.2em]">
            &copy; {new Date().getFullYear()} SmartBill Inc.
          </div>
        </div>
      </footer>
    </div>
  );
}
