import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  LifeBuoy, MessageSquare, Clock, CheckCircle2, 
  User, Loader2, Send, X, ShieldAlert, AlertCircle,
  Filter, MoreHorizontal
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TicketMessage {
  _id: string;
  senderId: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  message: string;
  createdAt: string;
}

interface SupportTicket {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  customerId: {
    _id: string;
    name: string;
    email: string;
  };
  staffId?: {
    name: string;
    email: string;
  };
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export default function Support() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const { token, user } = useAuth();

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tickets", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [token]);

  const fetchTicketDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedTicket(data.ticket);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/tickets/${selectedTicket._id}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: replyMessage })
      });
      if (res.ok) {
        setReplyMessage("");
        fetchTicketDetails(selectedTicket._id);
        fetchTickets(); // Refresh list as well
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/tickets/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchTickets();
        if (selectedTicket?._id === id) {
          fetchTicketDetails(id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTickets = tickets.filter(t => 
    statusFilter === "all" || t.status === statusFilter
  );

  const stats = {
    open: tickets.filter(t => t.status === "open").length,
    resolved: tickets.filter(t => t.status === "resolved").length,
    urgent: tickets.filter(t => t.priority === "urgent" && t.status !== "resolved").length
  };

  if (isLoading && tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium tracking-wide">Connecting to support core...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white uppercase">Support Ops</h1>
            <div className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-black text-amber-500 uppercase tracking-widest leading-none mt-1">
              Live Response
            </div>
          </div>
          <p className="text-sm text-gray-400 max-w-xl">Enterprise ticket management for SmartBill. Monitor, reply, and resolve customer queries in real-time.</p>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
           <div className="px-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-center">
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-tighter mb-1">Open</p>
             <p className="text-xl font-bold text-white">{stats.open}</p>
           </div>
           <div className="px-4 py-3 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-center">
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-tighter mb-1">Resolved</p>
             <p className="text-xl font-bold text-emerald-400">{stats.resolved}</p>
           </div>
           <div className="px-4 py-3 bg-rose-500/5 border border-rose-500/10 rounded-2xl text-center">
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-tighter mb-1">Urgent</p>
             <p className="text-xl font-bold text-rose-500">{stats.urgent}</p>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pb-2 overflow-x-auto no-scrollbar">
        {["all", "open", "in_progress", "resolved", "closed"].map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap
              ${statusFilter === status 
                ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                : "bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300"}
            `}
          >
            {status.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredTickets.map((ticket, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.05, 0.5) }}
            key={ticket._id} 
            className={`glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group hover:border-indigo-500/30 transition-all border-white/5
              ${ticket.status === 'resolved' ? 'opacity-60 grayscale-[0.5]' : ''}
            `}
          >
            <div className="flex items-start gap-4 flex-1">
               <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border shadow-inner
                ${ticket.status === 'open' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 
                  ticket.status === 'in_progress' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 
                  'bg-white/5 border-white/10 text-gray-500'}
               `}>
                 <LifeBuoy className="w-6 h-6" />
               </div>
               <div className="flex-1 min-w-0">
                 <div className="flex flex-wrap items-center gap-3 mb-1.5">
                   <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors truncate">{ticket.title}</h3>
                   <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest
                    ${ticket.priority === 'urgent' ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20' : 
                      ticket.priority === 'high' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 
                      'bg-white/10 text-gray-400'}
                   `}>
                     {ticket.priority}
                   </span>
                 </div>
                 <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5 font-medium"><User className="w-3.5 h-3.5 opacity-50" /> {ticket.customerId?.name || 'Unknown User'}</span>
                    <span className="flex items-center gap-1.5 font-medium"><Clock className="w-3.5 h-3.5 opacity-50" /> {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                    <span className="text-[10px] text-gray-600 font-mono tracking-tighter">#{ticket._id.slice(-6).toUpperCase()}</span>
                 </div>
               </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
               <button 
                onClick={() => fetchTicketDetails(ticket._id)}
                className="flex-1 md:flex-initial px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2"
               >
                 <MessageSquare className="w-4 h-4" />
                 View Chat
               </button>
               {ticket.status !== 'resolved' && (
                 <button 
                  onClick={() => updateStatus(ticket._id, "resolved")}
                  className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all"
                  title="Resolve Ticket"
                 >
                   <CheckCircle2 className="w-5 h-5" />
                 </button>
               )}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredTickets.length === 0 && (
        <div className="py-32 text-center glass-card border-dashed">
          <CheckCircle2 className="w-20 h-20 text-emerald-500/20 mx-auto mb-6" />
          <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">Queue Clear</h3>
          <p className="text-sm text-gray-500">No tickets matches your current filter.</p>
        </div>
      )}

      {/* Ticket Details Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTicket(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl h-[80vh] glass-card flex flex-col border border-white/10 overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
                     <LifeBuoy className="w-6 h-6" />
                   </div>
                   <div>
                     <h2 className="text-xl font-bold text-white leading-tight">{selectedTicket.title}</h2>
                     <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500 font-medium">{selectedTicket.customerId.name}</span>
                        <div className="w-1 h-1 rounded-full bg-white/20"></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest
                          ${selectedTicket.status === 'open' ? 'text-indigo-400' : 'text-emerald-400'}
                        `}>{selectedTicket.status.replace("_", " ")}</span>
                     </div>
                   </div>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="p-2 text-gray-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 mb-8">
                  <div className="flex items-center gap-2 mb-2 text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                    <ShieldAlert className="w-3 h-3" /> Initial Query
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed italic">"{selectedTicket.description}"</p>
                </div>

                {selectedTicket.messages.map((msg) => (
                  <div key={msg._id} className={`flex flex-col ${msg.senderId._id === user?.id ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1.5">
                       <span className={`text-[10px] font-black uppercase tracking-widest ${msg.senderId._id === user?.id ? 'text-indigo-400' : 'text-gray-500'}`}>
                         {msg.senderId.name} {msg.senderId.role === 'staff' && <span className="opacity-50">(STAFF)</span>}
                       </span>
                       <span className="text-[10px] text-gray-700 italic">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed border
                      ${msg.senderId._id === user?.id 
                        ? 'bg-indigo-600 text-white border-indigo-500/50 rounded-tr-none shadow-lg shadow-indigo-600/10' 
                        : 'bg-white/5 text-gray-300 border-white/10 rounded-tl-none'}
                    `}>
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div className="p-6 border-t border-white/10 bg-white/[0.02]">
                <form onSubmit={handleSendReply} className="flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Type your official reply..."
                    disabled={isSubmitting || selectedTicket.status === 'closed'}
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 transition-all disabled:opacity-50"
                  />
                  <button 
                    type="submit"
                    disabled={isSubmitting || !replyMessage.trim() || selectedTicket.status === 'closed'}
                    className="bg-indigo-500 hover:bg-indigo-400 text-white px-6 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </button>
                </form>
                {selectedTicket.status === 'resolved' && (
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-4 text-center">
                    This ticket is resolved. Further replies will automatically reopen it.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
