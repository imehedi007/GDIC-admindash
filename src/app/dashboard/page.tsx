'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { OverviewView } from '@/components/views/OverviewView';
import { ClaimsView } from '@/components/views/ClaimsView';
import { SearchView } from '@/components/views/SearchView';
import { UsersRolesView } from '@/components/views/UsersRolesView';
import { SettingsView } from '@/components/views/SettingsView';
import { ReportsView } from '@/components/views/ReportsView';
import {
  PartnerPerfView,
  PolicyPerfView,
  CustomersView,
  PaymentsView,
  NotificationsView,
  PartnersMgmtView,
  PoliciesProductsView,
  JourneyConfigView,
  AuditLogsView
} from '@/components/views/CommonViews';

export default function DashboardLayout({ defaultTab = 'overview' }: { defaultTab?: string }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [searchVal, setSearchVal] = useState('');

  const handleSearchTrigger = (term: string) => {
    setSearchVal(term);
    setActiveTab('search');
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView />;
      case 'partner-perf':
        return <PartnerPerfView />;
      case 'policy-perf':
        return <PolicyPerfView />;
      case 'customers':
        return <CustomersView />;
      case 'payments':
        return <PaymentsView />;
      case 'claims':
        return <ClaimsView />;
      case 'reports':
        return <ReportsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'partners-mgmt':
        return <PartnersMgmtView />;
      case 'policies-products':
        return <PoliciesProductsView />;
      case 'journey-config':
        return <JourneyConfigView />;
      case 'users-roles':
        return <UsersRolesView />;
      case 'audit-logs':
        return <AuditLogsView />;
      case 'integration-health':
      case 'settings':
        return <SettingsView />;
      case 'search':
        return (
          <SearchView
            initialSearchTerm={searchVal}
            onClearSearch={() => setSearchVal('')}
          />
        );
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="flex h-screen bg-[#090b11] overflow-hidden select-none">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} onNavigate={(tab) => setActiveTab(tab)} />

      {/* Main panel layout */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header toolbar */}
        <Navbar onSearch={handleSearchTrigger} onNavigate={(tab) => setActiveTab(tab)} />

        {/* View container */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-b from-[#0e1326] to-[#090b11] p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {renderActiveView()}
          </div>
        </main>
      </div>
    </div>
  );
}
