import { useState, useEffect, useRef } from "react";
import { Search, User, CreditCard, FileText, Loader2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

interface SearchResult {
  users: any[];
  plans: any[];
  invoices: any[];
  subscriptions: any[];
}

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        performSearch();
      } else {
        setResults(null);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const performSearch = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data);
        setShowResults(true);
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const hasResults = results && (
    results.users.length > 0 || 
    results.plans.length > 0 || 
    results.invoices.length > 0 || 
    results.subscriptions.length > 0
  );

  const handleNavigate = (path: string) => {
    navigate(path);
    setShowResults(false);
    setQuery("");
  };

  return (
    <div className="relative w-full max-w-sm md:max-w-md group" ref={searchRef}>
      <div className="relative">
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${isLoading ? 'text-indigo-400 animate-pulse' : 'text-gray-500 group-focus-within:text-indigo-400'}`} />
        <input 
          ref={inputRef}
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setShowResults(true)}
          placeholder="Search collections..." 
          className="w-full pl-12 pr-14 py-3 glow-input rounded-xl text-sm text-white placeholder-gray-500 transition-all focus:outline-none"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
          <kbd className="hidden sm:flex h-5 w-5 items-center justify-center rounded border border-white/10 bg-white/5 text-[10px] font-black text-gray-500">⌘</kbd>
          <kbd className="hidden sm:flex h-5 w-5 items-center justify-center rounded border border-white/10 bg-white/5 text-[10px] font-black text-gray-500">K</kbd>
        </div>
        {query && (
          <button 
            onClick={() => { setQuery(""); setResults(null); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="absolute top-full left-0 right-0 mt-2 glass-panel shadow-2xl rounded-2xl overflow-hidden z-[100] border border-white/10 max-h-[450px] overflow-y-auto custom-scrollbar"
          >
            {isLoading && !results && (
              <div className="p-10 text-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-2" />
                <p className="text-sm text-gray-400">Searching platform...</p>
              </div>
            )}

            {!isLoading && results && !hasResults && (
              <div className="p-10 text-center">
                <p className="text-sm text-gray-400">No results found for "{query}"</p>
              </div>
            )}

            {results && hasResults && (
              <div className="py-2">
                {results.users.length > 0 && (
                  <div className="mb-2">
                    <p className="px-5 py-2 text-[10px] uppercase font-black tracking-[0.2em] text-gray-500">Users</p>
                    {results.users.map((u) => (
                      <button 
                        key={u._id}
                        onClick={() => handleNavigate('/admin/users')}
                        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 text-left transition-colors group/item"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 group-hover/item:bg-blue-500 group-hover/item:text-white transition-all">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white group-hover/item:text-indigo-400 transition-colors">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results.plans.length > 0 && (
                  <div className="mb-2">
                    <p className="px-5 py-2 text-[10px] uppercase font-black tracking-[0.2em] text-gray-500">Plans</p>
                    {results.plans.map((p) => (
                      <button 
                        key={p._id}
                        onClick={() => handleNavigate('/plans')}
                        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 text-left transition-colors group/item"
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-all">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white group-hover/item:text-indigo-400 transition-colors uppercase tracking-tight">{p.name}</p>
                          <p className="text-xs text-gray-500">${p.price}/mo</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {results.invoices.length > 0 && (
                  <div className="mb-2">
                    <p className="px-5 py-2 text-[10px] uppercase font-black tracking-[0.2em] text-gray-500">Invoices</p>
                    {results.invoices.map((inv) => (
                      <button 
                        key={inv._id}
                        onClick={() => handleNavigate(`/invoices`)}
                        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 text-left transition-colors group/item"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 group-hover/item:bg-emerald-500 group-hover/item:text-white transition-all">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white group-hover/item:text-indigo-400 transition-colors">Inv: {inv.invoiceId}</p>
                          <p className="text-xs text-gray-500 capitalize">{inv.status} • ${inv.amount}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
