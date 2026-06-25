'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Search, Bell, LogOut, ChevronDown, Check, UserCheck, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  onSearch?: (trackingNum: string) => void;
  onNavigate?: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearch, onNavigate }) => {
  const { currentUser, users, loginUser, logoutUser, notifications } = useApp();
  const [searchVal, setSearchVal] = useState('');
  const [showRolesDropdown, setShowRolesDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim() && onSearch) {
      onSearch(searchVal.trim());
      if (onNavigate) onNavigate('search');
    }
  };

  const handleRoleChange = (userId: string) => {
    loginUser(userId);
    setShowRolesDropdown(false);
    // Force refresh or tab reset
    if (onNavigate) onNavigate('overview');
  };

  // Filter out recent notifications to show
  const recentNotifications = notifications.slice(0, 5);

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0d1222]/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Left: Global Search */}
      <form onSubmit={handleSearchSubmit} className="w-96 relative">
        <input
          type="text"
          placeholder="Global tracking search... (e.g. TRK-10021, TRK-10023)"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
        />
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
      </form>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* INTERACTIVE DEMO CONTROL CENTER: Role Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRolesDropdown(!showRolesDropdown);
              setShowNotifDropdown(false);
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 border border-emerald-500/30 text-xs font-semibold text-emerald-400 transition-all cursor-pointer shadow-md shadow-emerald-500/5 animate-pulse-subtle"
          >
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Impersonate Role</span>
            <ChevronDown className="w-3 h-3 text-emerald-400" />
          </button>

          {showRolesDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#0f172a] border border-slate-800 shadow-2xl p-2 max-h-[420px] overflow-y-auto scrollbar z-50">
              <div className="px-3 py-2 border-b border-slate-800/80 mb-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Select User to Test RBAC Matrix
                </p>
              </div>
              <div className="space-y-1">
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => handleRoleChange(u.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                        isCurrent
                          ? 'bg-slate-800/80 text-emerald-400'
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold">{u.name}</p>
                        <span className="text-[9px] font-medium text-slate-400">
                          {u.role} {u.partnerId ? `(${u.partnerId.replace('part-', '').toUpperCase()})` : '(GDIC)'}
                        </span>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              setShowRolesDropdown(false);
            }}
            className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors relative cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-emerald-500" />
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-96 rounded-xl bg-[#0f172a] border border-slate-800 shadow-2xl p-2 z-50">
              <div className="px-3 py-2 border-b border-slate-800/80 mb-2 flex justify-between items-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Outbox & Notification Log
                </p>
                <span className="text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded">
                  Simulated
                </span>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {recentNotifications.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 text-center">No recent notifications</p>
                ) : (
                  recentNotifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/60">
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[9px] font-semibold uppercase bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                          {n.channel} ({n.recipientType})
                        </span>
                        <span className="text-[8px] text-slate-500">
                          {new Date(n.sentTime).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-200 mt-1">{n.event}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">To: {n.recipient}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="pt-2 mt-2 border-t border-slate-800 text-center">
                <button
                  onClick={() => {
                    setShowNotifDropdown(false);
                    if (onNavigate) onNavigate('notifications');
                  }}
                  className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  View Full Notification Ledger
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Current User Logged Badge / Logout */}
        <div className="h-8 w-px bg-slate-800" />
        
        <button
          onClick={logoutUser}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
          title="Reset to default Super Admin user"
        >
          <LogOut className="w-4 h-4" />
          <span>Reset Session</span>
        </button>
      </div>
    </header>
  );
};
