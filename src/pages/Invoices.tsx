import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Download, Eye, FileText, Search, CreditCard } from "lucide-react";
import jsPDF from "jspdf";
import { Button } from "../components/ui/Button";
import { motion } from "motion/react";

interface Invoice {
  invoiceId: string;
  planId: string;
  amount: number;
  status: string;
  createdAt: string;
}

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { token, user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/plans")
      .then(res => res.json())
      .then(data => setPlans(data.plans || []));

    if (token) {
      if (user?.role === "admin" || user?.role === "staff") {
        fetch("/api/invoices/all", { headers: { Authorization: `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => setInvoices(data.invoices || []))
          .finally(() => setIsLoading(false));
      } else {
        fetch("/api/invoices/me", { headers: { Authorization: `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => setInvoices(data.invoices || []))
          .finally(() => setIsLoading(false));
      }
    }
  }, [token, user]);

  const getPlanName = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    return plan ? plan.name : "Unknown Plan";
  };

  const handleDownload = (invoice: Invoice) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("SmartBill SaaS", 20, 20);
    
    doc.setFontSize(16);
    doc.text("INVOICE", 20, 35);
    
    doc.setFontSize(12);
    doc.text(`Invoice ID: ${invoice.invoiceId}`, 20, 50);
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 20, 60);
    doc.text(`Status: ${invoice.status}`, 20, 70);
    
    doc.text("---------------------------------------------------------", 20, 85);
    doc.text("Description", 20, 95);
    doc.text("Amount", 150, 95);
    doc.text("---------------------------------------------------------", 20, 105);
    
    doc.text(`Subscription to ${getPlanName(invoice.planId)} Plan`, 20, 115);
    doc.text(`$${invoice.amount.toFixed(2)}`, 150, 115);
    
    doc.text("---------------------------------------------------------", 20, 130);
    doc.text("Total:", 120, 140);
    doc.text(`$${invoice.amount.toFixed(2)}`, 150, 140);
    
    doc.save(`invoice_${invoice.invoiceId}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="h-8 bg-white/10 rounded w-48 mb-2 animate-pulse"></div>
            <div className="h-4 bg-white/10 rounded w-64 animate-pulse"></div>
          </div>
          <div className="h-12 bg-white/10 rounded-xl w-full sm:w-64 animate-pulse"></div>
        </div>
        <div className="glass-card overflow-hidden divide-y divide-white/5">
          <div className="h-12 bg-white/[0.02] animate-pulse"></div>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-16 bg-white/[0.01] animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    getPlanName(inv.planId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
            {(user?.role === 'admin' || user?.role === 'staff') ? 'All Invoices' : 'Your Invoices'}
          </h1>
          <p className="text-sm text-gray-400">View, search, and download your billing history.</p>
        </div>
        
        <div className="relative w-full sm:w-auto group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search invoice ID or plan..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 pl-12 pr-4 py-3 glow-input rounded-xl text-sm text-white placeholder-gray-500 transition-all font-mono"
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        {filteredInvoices.length > 0 ? (
          <>
            {/* Desktop & Tablet Table View */}
            <div className="hidden sm:block overflow-x-auto relative z-10 w-full scrollbar-hide">
              <table className="min-w-full divide-y divide-white/10">
                <thead className="bg-white/[0.03]">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                      Invoice
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest leading-none hidden lg:table-cell">
                      Plan
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest leading-none hidden md:table-cell">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                      Amount
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                      Status
                    </th>
                    <th scope="col" className="relative px-6 py-4">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredInvoices.map((invoice, index) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      key={invoice.invoiceId} 
                      className="hover:bg-white/[0.04] transition-colors group"
                    >
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 border border-white/10 group-hover:border-indigo-500/50 group-hover:text-indigo-400 transition-all">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-sm font-bold text-white font-mono group-hover:text-indigo-400 transition-colors">
                            {invoice.invoiceId}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-300 hidden lg:table-cell font-medium">
                        {getPlanName(invoice.planId)}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-400 hidden md:table-cell font-mono">
                        {new Date(invoice.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm text-white font-bold tracking-tight">
                        ${invoice.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-[10px] font-bold rounded-full uppercase tracking-wider bg-green-500/20 text-green-400 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                          {invoice.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right text-sm">
                        <div className="flex justify-end gap-3 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                          <Link 
                            to={`/invoices/${invoice.invoiceId}`}
                            className="p-2 text-gray-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors border border-transparent hover:border-indigo-500/30"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button 
                            onClick={() => handleDownload(invoice)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/20"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card-based List View */}
            <div className="sm:hidden relative z-10 divide-y divide-white/10">
              {filteredInvoices.map((invoice, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={invoice.invoiceId}
                  className="p-4 flex flex-col gap-4"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-indigo-400 border border-white/10">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 italic">Invoice ID</p>
                        <p className="text-sm font-bold text-white font-mono">{invoice.invoiceId}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-500/10 text-green-400 border border-green-500/20">
                      {invoice.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                    <div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Plan</p>
                      <p className="text-xs text-gray-300 font-medium">{getPlanName(invoice.planId)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Amount</p>
                      <p className="text-sm font-bold text-white font-mono">${invoice.amount.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <p className="text-xs text-gray-500 font-medium">{new Date(invoice.createdAt).toLocaleDateString()}</p>
                    <div className="flex gap-2">
                       <Link 
                          to={`/invoices/${invoice.invoiceId}`}
                          className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg text-xs font-bold"
                        >
                          <Eye className="w-4 h-4" /> View
                        </Link>
                        <button 
                          onClick={() => handleDownload(invoice)}
                          className="p-2 text-gray-400 hover:text-white bg-white/5 rounded-lg border border-white/10"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        ) : (

          <div className="flex flex-col items-center justify-center py-20 px-4 relative z-10">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10 shadow-lg">
              <FileText className="w-10 h-10 text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No invoices found</h3>
            <p className="text-sm text-gray-400 mb-8 text-center max-w-sm">
              You haven't made any payments yet. When you subscribe to a plan, your invoices will magically appear here.
            </p>
            <Link to="/plans" className="glow-btn px-6 py-3 rounded-xl text-white font-bold text-sm">
              View Pricing Plans
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
