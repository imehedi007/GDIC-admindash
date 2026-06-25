'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  TrendingUp,
  Layers,
  Users,
  CreditCard,
  Bell,
  Link2,
  ShieldCheck,
  Sliders,
  FileText,
  Activity,
  Plus,
  RefreshCw,
  AlertTriangle,
  Mail,
  UserCheck,
  ChevronRight
} from 'lucide-react';

// -------------------------------------------------------------
// 1. PartnerPerfView
// -------------------------------------------------------------
export const PartnerPerfView: React.FC = () => {
  const { currentUser, partners, purchases } = useApp();

  const filteredPartners = currentUser.role.startsWith('Partner')
    ? partners.filter(p => p.id === currentUser.partnerId)
    : partners;

  const partnerMetrics = filteredPartners.map((p, index) => {
    const list = purchases.filter(pur => pur.partnerId === p.id);
    const visitors = 10000 + (index * 5000);
    const conversions = list.filter(pur => pur.status === 'Completed').length;
    const ratio = visitors > 0 ? ((conversions / visitors) * 100).toFixed(2) : '0';
    const revenue = list.filter(pur => pur.paymentStatus === 'Success').reduce((sum, pur) => sum + pur.premiumAmount, 0);

    return { ...p, visitors, conversions, ratio, revenue, rank: index + 1 };
  }).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Partner Performance Metrics</h1>
        <p className="text-xs text-slate-400">Rankings, conversion ratios, and gross premium volumes across all partners.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/10">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner Performance Rankings (Section 22.4)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase">
                <th className="p-4 text-center">Rank</th>
                <th className="p-4">Partner Name</th>
                <th className="p-4">Integration Type</th>
                <th className="p-4 text-right">Est. Visitors</th>
                <th className="p-4 text-right">Conversions</th>
                <th className="p-4 text-right">Ratio</th>
                <th className="p-4 text-right">Revenue (BDT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {partnerMetrics.map((p, idx) => (
                <tr key={p.id} className="hover:bg-slate-900/10">
                  <td className="p-4 text-center font-bold text-emerald-400">{idx + 1}</td>
                  <td className="p-4 font-semibold text-slate-200">{p.name}</td>
                  <td className="p-4 text-slate-400">{p.integrationType}</td>
                  <td className="p-4 text-right text-slate-400">{p.visitors.toLocaleString()}</td>
                  <td className="p-4 text-right text-slate-300">{p.conversions}</td>
                  <td className="p-4 text-right text-slate-300 font-mono font-medium">{p.ratio}%</td>
                  <td className="p-4 text-right font-bold text-emerald-400">BDT {p.revenue.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 2. PolicyPerfView
// -------------------------------------------------------------
export const PolicyPerfView: React.FC = () => {
  const { currentUser, policies, purchases, products } = useApp();

  const filteredPolicies = currentUser.role.startsWith('Partner')
    ? policies.filter(pol => products.some(prod => prod.policyId === pol.id && prod.partnerAvailability.includes(currentUser.partnerId || '')))
    : policies;

  const policyMetrics = filteredPolicies.map((pol) => {
    const policyPurchases = purchases.filter(pur => {
      const prod = products.find(pr => pr.id === pur.productId);
      return prod?.policyId === pol.id && (!currentUser.role.startsWith('Partner') || pur.partnerId === currentUser.partnerId);
    });

    const visitors = 18000;
    const selection = Math.round(visitors * 0.4);
    const formFilled = Math.round(selection * 0.75);
    const sales = policyPurchases.filter(p => p.status === 'Completed').length;
    const revenue = policyPurchases.filter(p => p.paymentStatus === 'Success').reduce((sum, p) => sum + p.premiumAmount, 0);

    return {
      ...pol,
      visitors,
      selection,
      formFilled,
      sales,
      revenue
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Policy Funnel & Performance</h1>
        <p className="text-xs text-slate-400">Policy-wise conversions, visitor counts, and pipeline funnel analysis (Section 22.5).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {policyMetrics.map((p) => (
          <div key={p.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800/80 pb-2.5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{p.name}</h3>
              <span className="text-[10px] text-emerald-400 font-bold">BDT {p.revenue.toLocaleString()}</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Visitors</span>
                <span className="font-semibold text-slate-200 block mt-1">{p.visitors}</span>
              </div>
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Selects</span>
                <span className="font-semibold text-slate-200 block mt-1">{p.selection}</span>
              </div>
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Forms</span>
                <span className="font-semibold text-slate-200 block mt-1">{p.formFilled}</span>
              </div>
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] text-slate-500 font-bold block uppercase">Sales</span>
                <span className="font-bold text-emerald-400 block mt-1">{p.sales}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 3. CustomersView
// -------------------------------------------------------------
export const CustomersView: React.FC = () => {
  const { currentUser, customers, purchases, partners } = useApp();

  const filteredCustomers = currentUser.role.startsWith('Partner')
    ? customers.filter(c => c.partnerSource === currentUser.partnerId)
    : customers;

  const filteredPurchases = currentUser.role.startsWith('Partner')
    ? purchases.filter(p => p.partnerId === currentUser.partnerId)
    : purchases;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Customers & Purchases Registry</h1>
        <p className="text-xs text-slate-400">Search customer profiles, view mobile contacts, and track active policy purchases.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/10">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Customer Directory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase">
                <th className="p-4">Customer Details</th>
                <th className="p-4">Mobile Contacts</th>
                <th className="p-4">NID / Passport</th>
                <th className="p-4">Channel Origin</th>
                <th className="p-4">Purchase History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredCustomers.map((c) => {
                const customerPurchases = filteredPurchases.filter(p => p.customerId === c.id);
                const partnerObj = partners.find(p => p.id === c.partnerSource);

                return (
                  <tr key={c.id} className="hover:bg-slate-900/10">
                    <td className="p-4">
                      <div className="font-semibold text-slate-200">{c.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{c.email}</div>
                    </td>
                    <td className="p-4 font-mono text-slate-300">{c.mobile}</td>
                    <td className="p-4 font-mono text-slate-300">{c.nidPassport}</td>
                    <td className="p-4 text-slate-400">{partnerObj ? partnerObj.name : c.partnerSource}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {customerPurchases.map(p => (
                          <span key={p.id} className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 border border-slate-700">
                            {p.trackingNumber}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 4. PaymentsView
// -------------------------------------------------------------
export const PaymentsView: React.FC = () => {
  const { currentUser, payments, purchases } = useApp();

  const filteredPurchases = currentUser.role.startsWith('Partner')
    ? purchases.filter(p => p.partnerId === currentUser.partnerId)
    : purchases;

  const filteredPayments = currentUser.role.startsWith('Partner')
    ? payments.filter(pay => filteredPurchases.some(pur => pur.id === pay.purchaseId))
    : payments;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Payments Monitor</h1>
        <p className="text-xs text-slate-400">Reconcile transaction responses, checkout gateways, and failure reports.</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/10">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Payment Transactions ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase">
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Linked Tracking</th>
                <th className="p-4">Gateway Provider</th>
                <th className="p-4 text-right">Amount (BDT)</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredPayments.map((p) => {
                const purchase = filteredPurchases.find(pur => pur.id === p.purchaseId);
                return (
                  <tr key={p.id} className="hover:bg-slate-900/10">
                    <td className="p-4 font-mono font-semibold text-slate-300">{p.transactionId}</td>
                    <td className="p-4 font-mono text-slate-400">{purchase ? purchase.trackingNumber : 'None'}</td>
                    <td className="p-4 text-slate-300 font-medium">{p.gateway}</td>
                    <td className="p-4 text-right font-bold text-slate-200">BDT {p.amount.toLocaleString()}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        p.status === 'Success' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                      }`}>
                        {p.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 font-mono">{new Date(p.paymentDate).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 5. NotificationsView
// -------------------------------------------------------------
export const NotificationsView: React.FC = () => {
  const { currentUser, notifications, partners, customers } = useApp();

  const filteredNotifications = currentUser.role.startsWith('Partner')
    ? notifications.filter(n => {
        if (n.recipientType === 'Partner') {
          const partnerObj = partners.find(p => p.id === currentUser.partnerId);
          return n.recipient.includes(partnerObj?.name || '');
        }
        if (n.recipientType === 'Customer') {
          const customerObj = customers.find(c => c.email === n.recipient || c.mobile === n.recipient);
          return customerObj?.partnerSource === currentUser.partnerId;
        }
        return false;
      })
    : notifications;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Outbox & Notifications log</h1>
        <p className="text-xs text-slate-400 font-medium">Verify outgoing SMS, emails, and dashboard alert distributions (Section 11).</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/10">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Outgoing Alert ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase">
                <th className="p-4">Event Trigger</th>
                <th className="p-4">Recipients</th>
                <th className="p-4 text-center">Channel</th>
                <th className="p-4 text-center">Dispatch Status</th>
                <th className="p-4">Time Sent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredNotifications.map((n) => (
                <tr key={n.id} className="hover:bg-slate-900/10">
                  <td className="p-4 font-semibold text-slate-200">{n.event}</td>
                  <td className="p-4 text-slate-300 font-medium">{n.recipient}</td>
                  <td className="p-4 text-center">
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                      {n.channel}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className="text-[10px] text-emerald-400 font-bold">Sent</span>
                  </td>
                  <td className="p-4 text-slate-400 font-mono">{new Date(n.sentTime).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 6. PartnersMgmtView
// -------------------------------------------------------------
export const PartnersMgmtView: React.FC = () => {
  const { currentUser, partners, updatePartner } = useApp();

  const filteredPartners = currentUser.role.startsWith('Partner')
    ? partners.filter(p => p.id === currentUser.partnerId)
    : partners;

  const handleToggleStatus = (pId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    updatePartner(pId, { status: nextStatus });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Partner Configuration Manager</h1>
        <p className="text-xs text-slate-400 font-medium">Verify profiles and integration parameters for fintech and banking channels.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPartners.map((p) => (
          <div key={p.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800/80 pb-2.5">
              <div>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{p.type}</span>
                <h3 className="text-xs font-bold text-slate-200 mt-0.5">{p.name}</h3>
              </div>
              <button
                onClick={() => handleToggleStatus(p.id, p.status)}
                className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
                  p.status === 'Active' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25' 
                    : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/25'
                }`}
              >
                {p.status}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Contact Person:</span>
                <span className="text-slate-300 font-semibold">{p.contactPerson}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Integration Mode:</span>
                <span className="text-slate-300 font-medium">{p.integrationType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Payment Gateway ownership:</span>
                <span className="text-slate-300 font-medium">{p.paymentType}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 7. PoliciesProductsView
// -------------------------------------------------------------
export const PoliciesProductsView: React.FC = () => {
  const { currentUser, policies, products, updatePolicy } = useApp();

  const handleToggleStatus = (pId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    updatePolicy(pId, { status: nextStatus });
  };

  const filteredPolicies = currentUser.role.startsWith('Partner')
    ? policies.filter(pol => products.some(prod => prod.policyId === pol.id && prod.partnerAvailability.includes(currentUser.partnerId || '')))
    : policies;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Policies & Products Registry</h1>
        <p className="text-xs text-slate-400">Configure underwriting criteria, policy fields, and partner pricing logic (Section 1.8).</p>
      </div>

      <div className="space-y-6">
        {filteredPolicies.map((p) => {
          const policyProducts = products.filter(pr => pr.policyId === p.id && (!currentUser.role.startsWith('Partner') || pr.partnerAvailability.includes(currentUser.partnerId || '')));

          return (
            <div key={p.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-start border-b border-slate-800/80 pb-2.5">
                <div>
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{p.type}</span>
                  <h3 className="text-xs font-bold text-slate-200 mt-0.5">{p.name}</h3>
                </div>
                <button
                  onClick={() => handleToggleStatus(p.id, p.status)}
                  className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
                    p.status === 'Active' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25' 
                      : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/25'
                  }`}
                >
                  {p.status}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                {/* Form fields & Rules */}
                <div className="space-y-3">
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Underwriting form fields</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {p.requiredFields.map(f => (
                        <span key={f} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Claims validation rules</h4>
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                      <div>Max claim: <span className="text-slate-200 font-bold">BDT {p.claimRules.maxAmount.toLocaleString()}</span></div>
                      <div>SLA limit: <span className="text-slate-200 font-bold">{p.claimRules.slaDays} Days</span></div>
                      <div>Requires Doctor Certificate: <span className="text-slate-200 font-bold">{p.claimRules.requireDoctorCertificate ? 'Yes' : 'No'}</span></div>
                      <div>Requires NID Verify: <span className="text-slate-200 font-bold">{p.claimRules.requireNID ? 'Yes' : 'No'}</span></div>
                    </div>
                  </div>
                </div>

                {/* Linked Products list */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Live Products & pricing</h4>
                  <div className="space-y-2">
                    {policyProducts.map(prod => (
                      <div key={prod.id} className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl flex justify-between items-center text-[10px]">
                        <div>
                          <p className="font-semibold text-slate-200">{prod.name}</p>
                          <p className="text-[8px] text-slate-500 uppercase mt-0.5">Availability: {prod.partnerAvailability.join(', ').replace(/part-/g, '')}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-emerald-400">BDT {prod.pricingLogic.basePremium}</span>
                          <span className="text-[8px] text-slate-500 block">+{prod.pricingLogic.taxRate}% VAT</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 8. JourneyConfigView
// -------------------------------------------------------------
export const JourneyConfigView: React.FC = () => {
  const { partners } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Journey Builder & Templates</h1>
        <p className="text-xs text-slate-400 font-medium">Map payment-first, form-first, embedded web views, and API structures (Section 7).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns: Visual Layout templates */}
        <div className="lg:col-span-2 space-y-6">
          {[
            {
              id: 'payment-first',
              title: 'Journey Type 1: Payment-First template',
              desc: 'Premium checkout completed before filling NID/custom forms. Used by commercial partners to ensure prompt cart conversions.',
              steps: ['User checkout on Partner App', 'Authorize payment', 'Generate tracking ID', 'Redirect to custom forms', 'Validate criteria & issue policy']
            },
            {
              id: 'form-first',
              title: 'Journey Type 2: Form-First template',
              desc: 'Form completion and underwriting validation occurs first, calculating premiums dynamically before payment checkout.',
              steps: ['Select insurance category', 'Fill required custom fields', 'Validate underwriting & calculate premium', 'Payment checkout', 'Policy issued']
            }
          ].map((temp) => (
            <div key={temp.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{temp.title}</h3>
                <p className="text-[11px] text-slate-400 mt-1">{temp.desc}</p>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center gap-2.5 text-[10px] text-slate-300 font-semibold font-mono">
                {temp.steps.map((step, idx) => (
                  <React.Fragment key={idx}>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 truncate max-w-[140px] text-center">
                      {step}
                    </div>
                    {idx < temp.steps.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-slate-600 shrink-0 hidden md:block" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Allocation sidebar */}
        <div className="lg:col-span-1 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner Allocation</h3>
          <div className="space-y-2 text-xs">
            {partners.map(p => (
              <div key={p.id} className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between">
                <span className="font-semibold text-slate-200">{p.name}</span>
                <span className="text-[9px] font-bold text-emerald-400 uppercase bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {p.integrationType === 'Embedded App' ? 'Payment-First' : 'Form-First'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 9. AuditLogsView
// -------------------------------------------------------------
export const AuditLogsView: React.FC = () => {
  const { currentUser, auditLogs } = useApp();

  const filteredLogs = currentUser.role.startsWith('Partner')
    ? auditLogs.filter(l => l.affectedPartner === currentUser.partnerId)
    : auditLogs;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">System Activity Audit Log</h1>
        <p className="text-xs text-slate-400 font-medium">Verify credentials logins, policy configuration updates, and claimant document approvals (Section 12).</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-4 border-b border-slate-800 bg-slate-900/10">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Audit events ledger</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase">
                <th className="p-4">User (Role)</th>
                <th className="p-4">Action performed</th>
                <th className="p-4">Previous state</th>
                <th className="p-4">New state</th>
                <th className="p-4">Metadata</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredLogs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-900/10">
                  <td className="p-4">
                    <div className="font-semibold text-slate-200">{l.userName}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{l.userRole}</div>
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-slate-300">{l.action}</span>
                    <span className="block text-[9px] text-slate-400 mt-0.5 uppercase tracking-wider">{l.module}</span>
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-500 truncate max-w-[120px]" title={l.previousValue}>
                    {l.previousValue || 'None'}
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-300 truncate max-w-[150px]" title={l.newValue}>
                    {l.newValue}
                  </td>
                  <td className="p-4 text-[9px] text-slate-400">
                    <div>IP: {l.ipAddress}</div>
                    <div className="text-[8px] text-slate-500 mt-0.5">{l.deviceBrowser}</div>
                  </td>
                  <td className="p-4 font-mono text-slate-400">{new Date(l.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
