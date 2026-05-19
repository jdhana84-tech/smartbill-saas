import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { Copy, Check, MousePointer2, Shield, User, Users, Star } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const isDemoMode = true; // Forcing true for this environment as per instructions

  const testAccounts = [
    {
      role: "Super Admin",
      email: "owner@smartbill.com",
      password: "Owner@SmartBill2026!",
      icon: <Star className="w-3.5 h-3.5" />,
      color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
    },
    {
      role: "Admin",
      email: "admin@smartbill.com",
      password: "Admin@SmartBill2026!",
      icon: <Shield className="w-3.5 h-3.5" />,
      color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
    },
    {
      role: "Staff",
      email: "staff@smartbill.com",
      password: "Staff@SmartBill2026!",
      icon: <Users className="w-3.5 h-3.5" />,
      color: "bg-purple-500/10 text-purple-400 border-purple-500/20"
    },
    {
      role: "Customer",
      email: "customer@smartbill.com",
      password: "Customer@SmartBill2026!",
      icon: <User className="w-3.5 h-3.5" />,
      color: "bg-blue-500/10 text-blue-400 border-blue-500/20"
    }
  ];

  const handleQuickFill = (accEmail: string, accPass: string) => {
    setEmail(accEmail);
    setPassword(accPass);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      login(data.token, data.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 mb-8"
        >
          <span className="text-white font-bold text-2xl">SB</span>
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-extrabold tracking-tight text-white mb-3"
        >
          Welcome Back
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400"
        >
          Manage your billing platform with ease.
        </motion.p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-10 sm:mx-auto sm:w-full sm:max-w-md space-y-8 relative z-10"
      >
        <div className="glass-card p-8 sm:p-10 border border-white/10 shadow-2xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-500/10 text-red-400 p-4 rounded-xl text-sm font-medium border border-red-500/30 flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                {error}
              </motion.div>
            )}
            
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-bold text-gray-300 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="block w-full px-4 py-3.5 glow-input rounded-xl text-white placeholder-gray-500 transition-all focus:ring-0 sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label htmlFor="password" className="block text-sm font-bold text-gray-300">
                  Password
                </label>
                <a href="#" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
                  Forgot password?
                </a>
              </div>
              <div className="relative group">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full px-4 py-3.5 glow-input rounded-xl text-white placeholder-gray-500 transition-all focus:ring-0 sm:text-sm"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="glow-btn flex w-full justify-center rounded-xl px-4 py-4 text-sm font-bold text-white shadow-lg focus:outline-none"
              >
                Sign in to SmartBill
              </button>
            </div>
          </form>

          <div className="mt-10 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account yet?{" "}
              <Link to="/signup" className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1">
                Create Account
                <span className="text-xl leading-none">→</span>
              </Link>
            </p>
          </div>
        </div>

        {/* Demo Credentials Section */}
        {isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6 border border-white/5 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/10 transition-all duration-500"></div>
            
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-1">Test Login Credentials</h3>
                <p className="text-[10px] text-gray-500 font-medium">Demo credentials for testing purposes</p>
              </div>
              <div className="px-2 py-1 rounded bg-indigo-500/10 border border-indigo-500/20">
                <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest leading-none">DEMO MODE</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {testAccounts.map((acc) => (
                <div key={acc.role} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group/item">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${acc.color}`}>
                      {acc.icon}
                      {acc.role}
                    </div>
                    <button
                      onClick={() => handleQuickFill(acc.email, acc.password)}
                      className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 opacity-0 group-hover/item:opacity-100 transition-all hover:bg-indigo-500 hover:text-white"
                      title="Quick Fill"
                    >
                      <MousePointer2 className="w-3 h-3" />
                    </button>
                  </div>
                  
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between group/email">
                      <span className="text-[10px] font-mono text-gray-400 truncate max-w-[140px]">{acc.email}</span>
                      <button 
                        onClick={() => handleCopy(acc.email, `${acc.role}-user`)}
                        className="p-1 text-gray-600 hover:text-white transition-colors"
                      >
                        {copiedId === `${acc.role}-user` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between group/pass">
                      <span className="text-[10px] font-mono text-gray-500 truncate">{acc.password}</span>
                      <button 
                        onClick={() => handleCopy(acc.password, `${acc.role}-pass`)}
                        className="p-1 text-gray-600 hover:text-white transition-colors"
                      >
                        {copiedId === `${acc.role}-pass` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
