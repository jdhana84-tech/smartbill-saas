import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2, CreditCard, UserPlus, Zap, Settings, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

const typeIcons: Record<string, any> = {
  subscription_activated: <Zap className="w-4 h-4 text-emerald-400" />,
  invoice_generated: <CreditCard className="w-4 h-4 text-blue-400" />,
  payment_success: <CheckCircle2 className="w-4 h-4 text-indigo-400" />,
  plan_upgraded: <Zap className="w-4 h-4 text-amber-400" />,
  user_created: <UserPlus className="w-4 h-4 text-purple-400" />,
  profile_updated: <Settings className="w-4 h-4 text-indigo-400" />,
  system: <Settings className="w-4 h-4 text-gray-400" />,
};

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all border border-white/5"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#0F172A] shadow-lg">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-3 w-80 md:w-96 glass-card shadow-2xl z-50 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Notifications</h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {notifications.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {notifications.map((n) => (
                    <div 
                      key={n._id} 
                      onClick={() => !n.isRead && markAsRead(n._id)}
                      className={`p-4 hover:bg-white/[0.02] transition-colors cursor-pointer relative group ${!n.isRead ? 'bg-indigo-500/[0.03]' : ''}`}
                    >
                      <div className="flex gap-4">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5 
                          ${!n.isRead ? 'bg-white/10 shadow-lg' : 'bg-white/5 opacity-50'}`}
                        >
                          {typeIcons[n.type] || typeIcons.system}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <p className={`text-sm tracking-tight ${!n.isRead ? 'text-white font-bold' : 'text-gray-400 font-medium'}`}>
                              {n.title}
                            </p>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors">
                            {n.message}
                          </p>
                        </div>
                      </div>
                      {!n.isRead && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center flex flex-col items-center justify-center opacity-50">
                  <Bell className="w-10 h-10 text-gray-600 mb-4" />
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">No notifications</p>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-white/5 bg-white/[0.01] text-center">
              <Link 
                to="/dashboard" 
                onClick={() => setIsOpen(false)}
                className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 tracking-[0.2em] uppercase"
              >
                View all activity
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
