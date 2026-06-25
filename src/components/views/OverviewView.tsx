'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { LineChart, BarChart, DonutChart, FunnelChart, ChartDataPoint } from '../DashboardCharts';
import {
  Users,
  Percent,
  CircleDollarSign,
  AlertTriangle,
  FileCheck2,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingDown,
  Building,
  ShieldAlert,
  Download
} from 'lucide-react';

export const OverviewView: React.FC = () => {
  const {
    currentUser,
    partners,
    policies,
    products,
    purchases,
    payments,
    claims,
    auditLogs,
    hasAccess,
    getFilteredPurchases,
    getFilteredClaims,
    getFilteredRevenue
  } = useApp();

  const [dateRange, setDateRange] = useState('30days');
  const [selectedPartnerFilter, setSelectedPartnerFilter] = useState('all');
  const [selectedPolicyFilter, setSelectedPolicyFilter] = useState('all');

  // Load context-filtered records based on role
  const filteredPurchases = getFilteredPurchases();
  const filteredClaims = getFilteredClaims();
  const filteredRevenue = getFilteredRevenue();

  // Helper stats
  const totalVisitors = currentUser.role.startsWith('Partner') 
    ? 25000 // Mock visitors for partner
    : 142000; // Mock visitors for GDIC overall

  const totalConversions = filteredPurchases.filter((p) => p.status === 'Completed').length;
  const conversionRatio = totalVisitors > 0 ? ((totalConversions / totalVisitors) * 100).toFixed(2) : '0';

  const activePoliciesCount = policies.filter((p) => p.status === 'Active').length;

  // ---------------------------------------------------------------------------
  // DASHBOARD TYPE 1: PARTNER DASHBOARD (e.g. bKash Admin/Analyst)
  // ---------------------------------------------------------------------------
  if (currentUser.role.startsWith('Partner ')) {
    // Compile own partner performance metrics
    const partnerObj = partners.find((p) => p.id === currentUser.partnerId);
    const partnerName = partnerObj ? partnerObj.name : 'Partner';

    const ownPurchases = filteredPurchases;
    const ownClaims = filteredClaims;
    const ownRevenue = filteredRevenue;

    // Funnel stages (Visitors -> Selection -> Form Filling -> Payment -> Policy Issued)
    const totalOwnVisitors = 28000;
    const selectionCount = Math.round(totalOwnVisitors * 0.45); // 45% select
    const formCount = Math.round(selectionCount * 0.70); // 70% fill form
    const paymentCount = ownPurchases.filter(p => p.paymentStatus === 'Success').length;
    const issuedCount = ownPurchases.filter(p => p.policyStatus === 'Issued').length;

    const funnelData: ChartDataPoint[] = [
      { label: 'Website / App Visitors', value: totalOwnVisitors },
      { label: 'Product Selection', value: selectionCount },
      { label: 'Form Completion', value: formCount },
      { label: 'Completed Payments', value: paymentCount },
      { label: 'Policies Issued', value: issuedCount }
    ];

    // Date-wise conversions
    const conversionTrendData: ChartDataPoint[] = [
      { label: 'June 19', value: 85 },
      { label: 'June 20', value: 92 },
      { label: 'June 21', value: 78 },
      { label: 'June 22', value: 110 },
      { label: 'June 23', value: 95 },
      { label: 'June 24', value: 125 },
      { label: 'June 25', value: ownPurchases.filter(p => p.purchaseDate.startsWith('2026-06-25') && p.status === 'Completed').length + 60 }
    ];

    // Product-wise sales
    const productSalesData: ChartDataPoint[] = products
      .filter((p) => p.partnerAvailability.includes(currentUser.partnerId || ''))
      .map((prod) => {
        const count = ownPurchases.filter((pur) => pur.productId === prod.id && pur.status === 'Completed').length;
        return { label: prod.name, value: count };
      });

    // Failed transactions
    const failedPurchases = ownPurchases.filter((p) => p.status === 'Failed' || p.policyStatus === 'Failed');

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-100">{partnerName} Portal</h1>
            <p className="text-xs text-slate-400">Real-time performance metrics and journey funnels.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl font-medium">
              Role Mode: {currentUser.role}
            </span>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="glass-panel p-4 rounded-xl">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Own Visitors</p>
            <p className="text-xl font-bold text-slate-100 mt-1">{totalOwnVisitors.toLocaleString()}</p>
            <span className="text-[9px] text-emerald-400 flex items-center gap-0.5 mt-2">
              <ArrowUpRight className="w-3 h-3" /> +12.4% vs last week
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Conversions</p>
            <p className="text-xl font-bold text-slate-100 mt-1">{totalConversions.toLocaleString()}</p>
            <span className="text-[9px] text-slate-500 mt-2 block">Policies bought successfully</span>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conversion Ratio</p>
            <p className="text-xl font-bold text-slate-100 mt-1">{( (totalConversions / totalOwnVisitors) * 100 ).toFixed(2)}%</p>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-emerald-500 h-full" style={{ width: `${(totalConversions / totalOwnVisitors) * 100}%` }} />
            </div>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Own Revenue</p>
            <p className="text-xl font-bold text-slate-100 mt-1">BDT {ownRevenue.toLocaleString()}</p>
            <span className="text-[9px] text-slate-500 mt-2 block">Excluding cancellations</span>
          </div>
          <div className="glass-panel p-4 rounded-xl">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Claims Registered</p>
            <p className="text-xl font-bold text-slate-100 mt-1">{ownClaims.length}</p>
            <span className="text-[9px] text-yellow-400 font-medium mt-2 block">
              {ownClaims.filter((c) => c.status === 'Pending' || c.status === 'Under Review').length} Processing
            </span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Daily Conversion Trend</h3>
            <LineChart data={conversionTrendData} color="#10b981" height={220} />
          </div>
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Product Sales Distribution</h3>
            <BarChart data={productSalesData} color="#6366f1" height={220} />
          </div>
        </div>

        {/* Funnel & Issues */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">Partner Funnel Analytics</h3>
            <FunnelChart data={funnelData} />
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">Own Failed Payments & Pending Issuances</h3>
              <div className="space-y-2 overflow-y-auto max-h-[220px] pr-1">
                {failedPurchases.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-10">No transaction issues reported.</p>
                ) : (
                  failedPurchases.map((fp) => (
                    <div key={fp.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-slate-200">{fp.trackingNumber}</p>
                        <p className="text-[10px] text-red-400 mt-1">Reason: {fp.failedReason || 'Failed payment'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-300">BDT {fp.premiumAmount}</span>
                        <p className="text-[9px] text-slate-500 mt-1">{new Date(fp.purchaseDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // DASHBOARD TYPE 2: CLAIM DEPARTMENT DASHBOARD (e.g. Claim Reviewer / Claim Admin)
  // ---------------------------------------------------------------------------
  if (currentUser.role.includes('Claim') || currentUser.role === 'Claim Reviewer' || currentUser.role === 'Claim Approver') {
    const totalClm = filteredClaims.length;
    const pendingClm = filteredClaims.filter((c) => c.status === 'Pending' || c.status === 'Submitted').length;
    const underReviewClm = filteredClaims.filter((c) => c.status === 'Under Review').length;
    const approvedClm = filteredClaims.filter((c) => c.status === 'Approved').length;
    const rejectedClm = filteredClaims.filter((c) => c.status === 'Rejected').length;
    const settledClm = filteredClaims.filter((c) => c.status === 'Settled').length;
    const slaBreachedClm = filteredClaims.filter((c) => c.isSlaBreached).length;

    // SLA stats
    const slaBreachedRatio = totalClm > 0 ? ((slaBreachedClm / totalClm) * 100).toFixed(0) : '0';

    // Claim distribution chart
    const statusDistribution: ChartDataPoint[] = [
      { label: 'Submitted', value: filteredClaims.filter((c) => c.status === 'Submitted').length },
      { label: 'Pending Review', value: filteredClaims.filter((c) => c.status === 'Pending').length },
      { label: 'Under Review', value: underReviewClm },
      { label: 'Missing Documents', value: filteredClaims.filter((c) => c.status === 'Missing Documents Requested').length },
      { label: 'Approved & Settled', value: approvedClm + settledClm },
      { label: 'Rejected / Hold', value: rejectedClm + filteredClaims.filter((c) => c.status === 'Hold').length }
    ];

    // Partner-wise claims volume
    const partnerClaims: ChartDataPoint[] = partners.map((p) => {
      const count = filteredClaims.filter((c) => c.partnerId === p.id).length;
      return { label: p.name, value: count };
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Claims Settlement Command</h1>
            <p className="text-xs text-slate-400">Monitor active claims, SLA indicators, and document approvals.</p>
          </div>
          <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl font-medium">
            Role Mode: {currentUser.role}
          </span>
        </div>

        {/* Claim Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="glass-panel p-4 rounded-xl border-l-4 border-slate-600">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Claims</p>
            <p className="text-2xl font-bold text-slate-100 mt-1">{totalClm}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-yellow-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Assignment</p>
            <p className="text-2xl font-bold text-yellow-500 mt-1">
              {filteredClaims.filter((c) => c.status === 'Submitted' && !c.assignedTo).length}
            </p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-blue-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Under Review</p>
            <p className="text-2xl font-bold text-blue-400 mt-1">{underReviewClm}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-red-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SLA Breached</p>
            <p className="text-2xl font-bold text-red-400 mt-1 animate-pulse">{slaBreachedClm}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-emerald-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Settled & Closed</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{settledClm}</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-red-400">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">SLA Breach Ratio</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{slaBreachedRatio}%</p>
          </div>
        </div>

        {/* Distributions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Claim Status Distribution</h3>
            <DonutChart data={statusDistribution} />
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner-wise Claims Volume</h3>
            <BarChart data={partnerClaims} color="#ef4444" height={200} />
          </div>
        </div>

        {/* Claim Queue */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Active Claims Queue</h3>
            <span className="text-[10px] text-slate-400 font-semibold bg-slate-900 border border-slate-800 px-2 py-1 rounded">
              Filters: SLA Breached + Pending Review
            </span>
          </div>
          <div className="divide-y divide-slate-800/80">
            {filteredClaims.filter(c => c.status !== 'Settled' && c.status !== 'Closed').map((c) => (
              <div key={c.id} className="p-4 hover:bg-slate-900/30 flex items-center justify-between transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${c.isSlaBreached ? 'bg-red-500 animate-ping' : 'bg-yellow-500'}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200 text-xs">{c.claimNumber}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                        {c.trackingNumber}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      BDT {c.claimAmount.toLocaleString()} &bull; Assigned to: {c.assignedTo ? 'Reviewer #'+c.assignedTo.replace('usr-','') : 'Unassigned'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                    c.status === 'Under Review' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    c.status === 'Missing Documents Requested' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                    'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {c.status}
                  </span>
                  <p className={`text-[9px] font-bold mt-1 ${c.isSlaBreached ? 'text-red-400' : 'text-slate-500'}`}>
                    {c.isSlaBreached ? 'SLA BREACHED' : `${c.slaBreachHours}h remaining`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // DASHBOARD TYPE 3: FINANCE & REVENUE DASHBOARD (e.g. GDIC Finance User)
  // ---------------------------------------------------------------------------
  if (currentUser.role === 'GDIC Finance User') {
    const totalRev = filteredRevenue;
    const settledClaimsAmt = claims.filter(c => c.status === 'Settled').reduce((sum, c) => sum + c.claimAmount, 0);
    const pendingClaimsAmt = claims.filter(c => c.status === 'Approved' || c.status === 'Settlement Processing').reduce((sum, c) => sum + c.claimAmount, 0);
    const failedPaymentCount = purchases.filter(p => p.paymentStatus === 'Failed').length;

    // Monthly revenue trend
    const revenueTrendData: ChartDataPoint[] = [
      { label: 'June 19', value: 85000 },
      { label: 'June 20', value: 110000 },
      { label: 'June 21', value: 95000 },
      { label: 'June 22', value: 130000 },
      { label: 'June 23', value: 145000 },
      { label: 'June 24', value: 160000 },
      { label: 'June 25', value: totalRev }
    ];

    // Partner-wise revenue distribution
    const partnerRevenueData: ChartDataPoint[] = partners.map((p) => {
      const rev = purchases.filter(pur => pur.partnerId === p.id && pur.paymentStatus === 'Success').reduce((sum, pur) => sum + pur.premiumAmount, 0);
      return { label: p.name, value: rev };
    });

    // Policy-wise revenue distribution
    const policyRevenueData: ChartDataPoint[] = policies.map((pol) => {
      const rev = purchases.filter(pur => {
        const prod = products.find(pr => pr.id === pur.productId);
        return prod?.policyId === pol.id && pur.paymentStatus === 'Success';
      }).reduce((sum, pur) => sum + pur.premiumAmount, 0);
      return { label: pol.name, value: rev };
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Financial Ledger Dashboard</h1>
            <p className="text-xs text-slate-400">Reconcile premiums, audit gateway distributions, and settlements.</p>
          </div>
          <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl font-medium">
            Role Mode: {currentUser.role}
          </span>
        </div>

        {/* Finance KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="glass-panel p-4 rounded-xl border-l-4 border-emerald-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Premium Revenue</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">BDT {totalRev.toLocaleString()}</p>
            <span className="text-[9px] text-slate-500 block mt-2">Received via digital channels</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-blue-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Paid Claims Settlement</p>
            <p className="text-xl font-bold text-slate-100 mt-1">BDT {settledClaimsAmt.toLocaleString()}</p>
            <span className="text-[9px] text-slate-500 block mt-2">Transferred to customer banks</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-yellow-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Settlements</p>
            <p className="text-xl font-bold text-yellow-400 mt-1">BDT {pendingClaimsAmt.toLocaleString()}</p>
            <span className="text-[9px] text-slate-500 block mt-2">Approved awaiting EFT run</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-red-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Failed Payments Count</p>
            <p className="text-xl font-bold text-red-400 mt-1">{failedPaymentCount}</p>
            <span className="text-[9px] text-red-400/80 font-medium block mt-2">
              Requires gateway audit
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-purple-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Net Yield Ratio</p>
            <p className="text-xl font-bold text-purple-400 mt-1">
              {totalRev > 0 ? (((totalRev - settledClaimsAmt) / totalRev) * 100).toFixed(1) : '100'}%
            </p>
            <span className="text-[9px] text-slate-500 block mt-2">Gross Premium vs Loss</span>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Revenue Trend (Linear)</h3>
            <LineChart data={revenueTrendData} color="#10b981" height={220} prefix="BDT " />
          </div>
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner Revenue Distribution</h3>
            <BarChart data={partnerRevenueData} color="#6366f1" height={220} prefix="BDT " />
          </div>
        </div>

        {/* Policy revenue comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Policy-wise Yield comparison</h3>
            <BarChart data={policyRevenueData} color="#10b981" height={200} prefix="BDT " />
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">Reconciliation Discrepancy Ledger</h3>
              <div className="space-y-2 overflow-y-auto max-h-[170px] pr-1">
                {purchases.filter(p => p.reconciliationStatus === 'Unmatched').map(up => (
                  <div key={up.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold text-slate-200">Recon ID: REC-290{up.trackingNumber.replace('TRK-','')}</p>
                      <p className="text-[10px] text-red-400 mt-1">Status: Gateway Success &bull; Core System Missing</p>
                    </div>
                    <div className="text-right">
                      <span className="text-red-400 font-bold">Unmatched</span>
                      <p className="text-[9px] text-slate-500 mt-1">Premium: BDT {up.premiumAmount}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button className="w-full mt-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Trigger Automated Bank Reconciliation Run
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // DASHBOARD TYPE 4: AUDITOR DASHBOARD (e.g. Auditor Role)
  // ---------------------------------------------------------------------------
  if (currentUser.role === 'Auditor') {
    const totalLogs = auditLogs.length;
    const settingsChanges = auditLogs.filter(a => a.module === 'Settings' || a.module === 'Policy Config' || a.module === 'Partner Management').length;
    const failedLogins = auditLogs.filter(a => a.action.toLowerCase().includes('failed') || a.status === 'Failed').length;
    const userMutations = auditLogs.filter(a => a.module === 'User Management').length;

    // Activity trend
    const auditTrendData: ChartDataPoint[] = [
      { label: 'June 20', value: 12 },
      { label: 'June 21', value: 15 },
      { label: 'June 22', value: 8 },
      { label: 'June 23', value: 24 },
      { label: 'June 24', value: 19 },
      { label: 'June 25', value: totalLogs }
    ];

    // Module-wise log distributions
    const moduleAuditData: ChartDataPoint[] = [
      { label: 'Authentication', value: auditLogs.filter(a => a.module === 'Authentication').length },
      { label: 'Claims Mgmt', value: auditLogs.filter(a => a.module === 'Claim Management').length },
      { label: 'User Mgmt', value: userMutations },
      { label: 'System Config', value: settingsChanges }
    ];

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Auditor Compliance Console</h1>
            <p className="text-xs text-slate-400">Review security events, settings change histories, and audit logs.</p>
          </div>
          <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl font-medium">
            Role Mode: {currentUser.role}
          </span>
        </div>

        {/* Audit Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border-l-4 border-slate-600">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Recorded Logs</p>
            <p className="text-xl font-bold text-slate-100 mt-1">{totalLogs} Records</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-yellow-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sensitive settings changes</p>
            <p className="text-xl font-bold text-yellow-400 mt-1">{settingsChanges} Changes</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-indigo-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">User Profile modifications</p>
            <p className="text-xl font-bold text-indigo-400 mt-1">{userMutations} Events</p>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-4 border-red-500">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">MFA / Login Alarms</p>
            <p className="text-xl font-bold text-red-400 mt-1">{failedLogins} Incidents</p>
          </div>
        </div>

        {/* Audit Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Daily Admin Activity Trend</h3>
            <LineChart data={auditTrendData} color="#8b5cf6" height={220} />
          </div>
          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Audit logs by module area</h3>
            <BarChart data={moduleAuditData} color="#3b82f6" height={220} />
          </div>
        </div>

        {/* Compliance checklist */}
        <div className="glass-panel p-5 rounded-2xl space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Compliance Status Checklist</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { rule: 'All Sensitive Admin changes require explanation comments', ok: true },
              { rule: 'Weekly report data export log checks', ok: true },
              { rule: 'Role-based access matrix aligned with policies', ok: true }
            ].map((rule, idx) => (
              <div key={idx} className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">{rule.rule}</span>
                <span className="text-emerald-400 font-bold">Compliant</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // DASHBOARD TYPE 5: OVERALL GDIC BUSINESS DASHBOARD (e.g. Super Admin / GDIC Business Admin)
  // ---------------------------------------------------------------------------
  // Partner-wise comparison
  const partnerComparisonData: ChartDataPoint[] = partners.map((p) => {
    const rev = purchases.filter((pur) => pur.partnerId === p.id && pur.paymentStatus === 'Success').reduce((sum, pur) => sum + pur.premiumAmount, 0);
    return { label: p.name, value: rev };
  });

  // Policy-wise comparison
  const policyComparisonData: ChartDataPoint[] = policies.map((pol) => {
    const rev = purchases.filter((pur) => {
      const prod = products.find((pr) => pr.id === pur.productId);
      return prod?.policyId === pol.id && pur.paymentStatus === 'Success';
    }).reduce((sum, pur) => sum + pur.premiumAmount, 0);
    return { label: pol.name, value: rev };
  });

  // Daily conversion trend
  const dailyConversionData: ChartDataPoint[] = [
    { label: 'June 19', value: 240 },
    { label: 'June 20', value: 310 },
    { label: 'June 21', value: 280 },
    { label: 'June 22', value: 390 },
    { label: 'June 23', value: 350 },
    { label: 'June 24', value: 480 },
    { label: 'June 25', value: totalConversions }
  ];

  // Daily revenue trend
  const dailyRevenueTrend: ChartDataPoint[] = [
    { label: 'June 19', value: 450000 },
    { label: 'June 20', value: 580000 },
    { label: 'June 21', value: 520000 },
    { label: 'June 22', value: 710000 },
    { label: 'June 23', value: 680000 },
    { label: 'June 24', value: 890000 },
    { label: 'June 25', value: filteredRevenue }
  ];

  // Table lists: failed payments & pending policy issuances
  const pendingPolicyIssuances = purchases.filter((p) => p.policyStatus === 'Pending');
  const failedPayments = purchases.filter((p) => p.paymentStatus === 'Failed');

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">GDIC Digital Insurance Control Hub</h1>
          <p className="text-xs text-slate-400">Cross-partner metrics, policy conversions, and core portal statistics.</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
          <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-xl font-medium">
            Role Mode: {currentUser.role}
          </span>
        </div>
      </div>

      {/* KPI Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Visitors</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{totalVisitors.toLocaleString()}</p>
          <span className="text-[9px] text-emerald-400 flex items-center gap-0.5 mt-2">
            <ArrowUpRight className="w-3 h-3 text-emerald-400" /> +8.2% vs last week
          </span>
        </div>
        <div className="glass-panel p-4 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conversions</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{totalConversions}</p>
          <span className="text-[9px] text-slate-500 mt-2 block">Successful policies issued</span>
        </div>
        <div className="glass-panel p-4 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conversion Ratio</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{conversionRatio}%</p>
          <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${conversionRatio}%` }} />
          </div>
        </div>
        <div className="glass-panel p-4 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Digital Revenue</p>
          <p className="text-xl font-bold text-emerald-400 mt-1">BDT {filteredRevenue.toLocaleString()}</p>
          <span className="text-[9px] text-slate-500 mt-2 block">Aggregate across all partners</span>
        </div>
        <div className="glass-panel p-4 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Claims</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{filteredClaims.length}</p>
          <span className="text-[9px] text-yellow-400 font-medium mt-2 block">
            {filteredClaims.filter((c) => c.status === 'Submitted' || c.status === 'Under Review').length} Action required
          </span>
        </div>
        <div className="glass-panel p-4 rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Policies</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{activePoliciesCount}</p>
          <span className="text-[9px] text-slate-500 mt-2 block">Product channels live</span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Aggregate Revenue Trend</h3>
          <LineChart data={dailyRevenueTrend} color="#10b981" height={200} prefix="BDT " />
        </div>
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Aggregate Conversions Trend</h3>
          <LineChart data={dailyConversionData} color="#6366f1" height={200} />
        </div>
      </div>

      {/* Comparisons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner-wise Revenue comparisons</h3>
          <BarChart data={partnerComparisonData} color="#6366f1" height={200} prefix="BDT " />
        </div>
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Policy-wise Sales distribution</h3>
          <BarChart data={policyComparisonData} color="#10b981" height={200} prefix="BDT " />
        </div>
      </div>

      {/* Problem Area Tables: Failed Payments & Pending Policy Issuances */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending policy issuance */}
        <div className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/10">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-yellow-500" /> Pending Policy Issuances
              </h3>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400 font-semibold border border-yellow-500/20">
                Action required
              </span>
            </div>
            <div className="divide-y divide-slate-800/80 max-h-[220px] overflow-y-auto pr-1">
              {pendingPolicyIssuances.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">No pending issuances.</p>
              ) : (
                pendingPolicyIssuances.map((p) => {
                  const partner = partners.find(pa => pa.id === p.partnerId);
                  return (
                    <div key={p.id} className="p-3.5 hover:bg-slate-900/30 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200">{p.trackingNumber}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            {partner?.name || p.partnerId}
                          </span>
                        </div>
                        <p className="text-[10px] text-red-400 mt-1 font-medium">Issue: {p.failedReason || 'API response delay'}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-300">BDT {p.premiumAmount}</span>
                        <p className="text-[9px] text-slate-500 mt-1">{new Date(p.purchaseDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Failed payments */}
        <div className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/10">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-red-500" /> Failed Payments Log
              </h3>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 font-semibold border border-red-500/20">
                Spike Alert
              </span>
            </div>
            <div className="divide-y divide-slate-800/80 max-h-[220px] overflow-y-auto pr-1">
              {failedPayments.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">No failed payments.</p>
              ) : (
                failedPayments.map((p) => {
                  const partner = partners.find(pa => pa.id === p.partnerId);
                  return (
                    <div key={p.id} className="p-3.5 hover:bg-slate-900/30 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-200">{p.trackingNumber}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            {partner?.name || p.partnerId}
                          </span>
                        </div>
                        <p className="text-[10px] text-red-400 mt-1 font-medium">Gateway: {p.failedReason || 'Verification failed'}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-300">BDT {p.premiumAmount}</span>
                        <p className="text-[9px] text-slate-500 mt-1">{new Date(p.purchaseDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
