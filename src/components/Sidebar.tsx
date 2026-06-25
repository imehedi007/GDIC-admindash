'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  AlertOctagon,
  Settings,
  Activity,
  CreditCard,
  Layers,
  Link2,
  FolderLock,
  Search,
  Bell,
  Sliders,
  HelpCircle
} from 'lucide-react';

interface SidebarProps {
  onNavigate?: (tab: string) => void;
  activeTab?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate, activeTab }) => {
  const { currentUser, hasAccess } = useApp();
  const pathname = usePathname();

  const menuItems = [
    {
      id: 'overview',
      name: 'Overview Dashboard',
      icon: LayoutDashboard,
      show: hasAccess('GDIC Dashboard') || hasAccess('Partner Dashboard')
    },
    {
      id: 'partner-perf',
      name: 'Partner Performance',
      icon: TrendingUp,
      show: hasAccess('GDIC Dashboard') || currentUser.role.startsWith('Partner')
    },
    {
      id: 'policy-perf',
      name: 'Policy Performance',
      icon: Layers,
      show: hasAccess('Policy Management') || hasAccess('GDIC Dashboard')
    },
    {
      id: 'customers',
      name: 'Customers & Purchases',
      icon: Users,
      show: hasAccess('GDIC Dashboard') || hasAccess('Partner Dashboard')
    },
    {
      id: 'payments',
      name: 'Payments Monitor',
      icon: CreditCard,
      show: hasAccess('Finance Dashboard') || hasAccess('Payment Configuration')
    },
    {
      id: 'claims',
      name: 'Claims Queue',
      icon: AlertOctagon,
      show: hasAccess('Claim Dashboard')
    },
    {
      id: 'reports',
      name: 'Report Center',
      icon: FileSpreadsheet,
      show: hasAccess('Reports')
    },
    {
      id: 'notifications',
      name: 'Notifications Log',
      icon: Bell,
      show: hasAccess('GDIC Dashboard') || currentUser.role.startsWith('Partner') || hasAccess('Claim Dashboard')
    },
    {
      id: 'partners-mgmt',
      name: 'Partner Profile Config',
      icon: Link2,
      show: hasAccess('Partner Management')
    },
    {
      id: 'policies-products',
      name: 'Policies & Products',
      icon: ShieldCheck,
      show: hasAccess('Policy Management') || hasAccess('Product Configuration')
    },
    {
      id: 'journey-config',
      name: 'Journey Builder',
      icon: Sliders,
      show: hasAccess('Journey Configuration')
    },
    {
      id: 'users-roles',
      name: 'Users & Roles (RBAC)',
      icon: FolderLock,
      show: hasAccess('User Management') || hasAccess('Role Management')
    },
    {
      id: 'audit-logs',
      name: 'System Audit Logs',
      icon: FileSpreadsheet,
      show: hasAccess('Audit Logs') || currentUser.role === 'Auditor'
    },
    {
      id: 'integration-health',
      name: 'Integration Health',
      icon: Activity,
      show: hasAccess('Integration Health') || hasAccess('Settings')
    },
    {
      id: 'settings',
      name: 'System Settings',
      icon: Settings,
      show: hasAccess('Settings') || currentUser.role === 'Super Admin'
    }
  ];

  return (
    <div className="w-72 min-h-screen bg-[#0d1222] border-r border-slate-800 flex flex-col justify-between shrink-0">
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="px-6 py-6 flex items-center gap-3 border-b border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-white font-bold text-xl">GD</span>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              GREEN DELTA
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">
              Control Hub
            </p>
          </div>
        </div>

        {/* User Card */}
        <div className="m-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-emerald-400 text-sm">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h2 className="text-xs font-semibold text-slate-200 truncate">{currentUser.name}</h2>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[9px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 max-w-full truncate">
                {currentUser.role}
              </span>
            </div>
          </div>
          {currentUser.partnerId && (
            <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex justify-between items-center text-[10px] text-slate-400">
              <span>Partner:</span>
              <span className="font-semibold text-slate-200 uppercase truncate max-w-[120px]">
                {currentUser.partnerId.replace('part-', '')}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto max-h-[calc(100vh-270px)] pr-1">
          {menuItems
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate && onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium transition-all duration-200 text-left ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/5 text-emerald-400 border-l-4 border-emerald-500 shadow-sm shadow-emerald-500/5 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-4 border-transparent'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}
        </nav>
      </div>

      {/* Footer Support */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/20 text-center">
        <div className="flex justify-center items-center gap-1.5 text-[10px] text-slate-500 font-medium">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>v1.0.0-MVP (Demo Stable)</span>
        </div>
      </div>
    </div>
  );
};
