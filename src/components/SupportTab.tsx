import React, { useState, useEffect } from "react";
import { 
  LifeBuoy, MessageSquare, Clock, Send, 
  Loader2, Plus, X, ShieldAlert, CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TicketMessage {
  _id: string;
  senderId: {
    _id: string;
    name: string;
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
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export default function SupportTab({ token }: { token: string | null }) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  
  // New Ticket Form
  const [newTicket, setNewTicket] = useState({ title: "", description: "", priority: "medium" });
  const [replyMessage, setReplyMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    if (token) fetchTickets();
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

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTicket)
      });
      if (res.ok) {
        setNewTicket({ title: "", description: "", priority: "medium" });
        setIsModalOpen(false);
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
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
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-500 text-sm">Retrieving your support history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h4 className="text-white font-bold tracking-tight">Support Tickets</h4>
          <p className="text-xs text-gray-500">View and track your support inquiries.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-400 transition-all shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" />
          New Ticket
        </button>
      </div>

      <div className="space-y-4">
        {tickets.map((ticket) => (
          <div 
            key={ticket._id}
            onClick={() => fetchTicketDetails(ticket._id)}
            className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between group hover:border-indigo-500/30 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-4 min-w-0">
               <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0
                 ${ticket.status === 'open' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}
               `}>
                 <LifeBuoy className="w-5 h-5" />
               </div>
               <div className="min-w-0">
                 <h5 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate">{ticket.title}</h5>
                 <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium">
                   <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                   <span className={`uppercase tracking-widest font-black ${ticket.priority === 'urgent' ? 'text-rose-500' : 'text-gray-600'}`}>{ticket.priority}</span>
                 </div>
               </div>
            </div>
            <div className="flex items-center gap-3">
               <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest
                 ${ticket.status === 'open' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}
               `}>{ticket.status.replace("_", " ")}</span>
               <MessageSquare className="w-4 h-4 text-gray-600 group-hover:text-indigo-500 transition-colors" />
            </div>
          </div>
        ))}

        {tickets.length === 0 && (
          <div className="py-12 text-center bg-white/[0.01] border border-dashed border-white/5 rounded-3xl">
             <LifeBuoy className="w-12 h-12 text-gray-700 mx-auto mb-4 opacity-30" />
             <p className="text-gray-500 text-sm font-medium">No tickets found. Need help? Create a new ticket!</p>
          </div>
        )}
      </div>

      {/* New Ticket Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg glass-card p-8 border border-white/10 shadow-2xl">
               <h3 className="text-xl font-bold text-white mb-2">Create Support Ticket</h3>
               <p className="text-xs text-gray-500 mb-8">Tell us what's happening and our staff will assist you shortly.</p>
               
               <form onSubmit={handleCreateTicket} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Subject / Issue Title</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Cannot access invoice #123"
                      value={newTicket.title}
                      onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:border-indigo-500/40 outline-none transition-all"
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Priority</label>
                    <select 
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:border-indigo-500/40 outline-none transition-all appearance-none bg-black"
                    >
                      <option value="low">Low - General Question</option>
                      <option value="medium">Medium - Functional Issue</option>
                      <option value="high">High - Billing / Access Problem</option>
                      <option value="urgent">Urgent - Platform Blocked</option>
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Describe your problem</label>
                    <textarea 
                      required
                      rows={4} 
                      placeholder="Provide details so we can help faster..."
                      value={newTicket.description}
                      onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:border-indigo-500/40 outline-none transition-all resize-none"
                    />
                 </div>
                 <div className="flex gap-4">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-gray-500 font-bold text-sm">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="flex-[2] py-3 bg-indigo-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-all flex items-center justify-center gap-2">
                      {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Ticket"}
                    </button>
                 </div>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ticket Details / Chat Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTicket(null)} className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-2xl h-[70vh] glass-card flex flex-col border border-white/10 overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white leading-tight">{selectedTicket.title}</h3>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Status: {selectedTicket.status}</p>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-sm text-gray-400 italic mb-6">
                  "{selectedTicket.description}"
                </div>

                {selectedTicket.messages.map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.senderId.role === 'customer' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm
                      ${msg.senderId.role === 'customer' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none'}
                    `}>
                      {msg.message}
                    </div>
                    <span className="text-[9px] text-gray-600 mt-1 uppercase tracking-tighter">{msg.senderId.name} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t border-white/10 bg-white/[0.02]">
                {selectedTicket.status === 'closed' ? (
                  <div className="flex items-center gap-2 text-rose-500 text-xs font-bold justify-center">
                    <ShieldAlert className="w-4 h-4" /> This ticket is closed.
                  </div>
                ) : (
                  <form onSubmit={handleSendReply} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type a message..."
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/40"
                    />
                    <button type="submit" disabled={isSubmitting || !replyMessage.trim()} className="bg-indigo-500 text-white p-2.5 rounded-xl transition-all disabled:opacity-50">
                      <Send className="w-5 h-5" />
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
