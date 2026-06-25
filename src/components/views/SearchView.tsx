'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Search, 
  MapPin, 
  CreditCard, 
  User, 
  FileText, 
  AlertOctagon, 
  Mail, 
  History, 
  ShieldCheck,
  EyeOff,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

interface SearchViewProps {
  initialSearchTerm?: string;
  onClearSearch?: () => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ initialSearchTerm = '', onClearSearch }) => {
  const {
    currentUser,
    purchases,
    customers,
    partners,
    products,
    policies,
    payments,
    claims,
    notifications,
    auditLogs
  } = useApp();

  const [searchVal, setSearchVal] = useState(initialSearchTerm);
  const [activeRecord, setActiveRecord] = useState<typeof purchases[0] | null>(null);
  const [maskCustomerData, setMaskCustomerData] = useState(true);

  // Sync state with prop updates (like navbar search redirects)
  useEffect(() => {
    if (initialSearchTerm) {
      setSearchVal(initialSearchTerm);
      const found = purchases.find(
        (p) => p.trackingNumber.toLowerCase() === initialSearchTerm.toLowerCase()
      );
      if (found) {
        setActiveRecord(found);
      }
    }
  }, [initialSearchTerm, purchases]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = purchases.find(
      (p) => p.trackingNumber.toLowerCase() === searchVal.trim().toLowerCase()
    );
    if (found) {
      setActiveRecord(found);
    } else {
      setActiveRecord(null);
    }
  };

  // Masking logic based on Section 22.6: partner users or unauthorized viewers have data masked
  const canViewUnmasked = currentUser.role === 'Super Admin' || currentUser.role === 'GDIC Claim Admin' || currentUser.role === 'Auditor';
  const shouldMask = maskCustomerData && !canViewUnmasked;

  const maskString = (str: string, visibleChars = 4) => {
    if (!str) return '';
    if (str.length <= visibleChars) return '*'.repeat(str.length);
    return str.substring(0, visibleChars) + '*'.repeat(str.length - visibleChars);
  };

  // Lookup sub-entities
  const customer = activeRecord ? customers.find((c) => c.id === activeRecord.customerId) : null;
  const partner = activeRecord ? partners.find((p) => p.id === activeRecord.partnerId) : null;
  const product = activeRecord ? products.find((pr) => pr.id === activeRecord.productId) : null;
  const policy = product ? policies.find((pol) => pol.id === product.policyId) : null;
  const payment = activeRecord ? payments.find((pay) => pay.purchaseId === activeRecord.id) : null;
  const claim = activeRecord ? claims.find((c) => c.trackingNumber === activeRecord.trackingNumber) : null;

  // Filter linked notifications
  const linkedNotifications = activeRecord && customer
    ? notifications.filter(
        (n) =>
          n.recipient.includes(customer.email) ||
          n.recipient.includes(customer.mobile) ||
          n.event.includes(activeRecord.trackingNumber)
      )
    : [];

  // Filter linked audit logs (admin changes referencing this tracking number)
  const linkedAuditLogs = activeRecord
    ? auditLogs.filter(
        (l) =>
          l.previousValue.includes(activeRecord.trackingNumber) ||
          l.newValue.includes(activeRecord.trackingNumber) ||
          l.reason?.includes(activeRecord.trackingNumber) ||
          l.affectedPolicy === product?.policyId
      )
    : [];

  // Construct Journey Timeline Stages (Section 22.1)
  const getTimelineStages = () => {
    if (!activeRecord) return [];

    const isPaymentFirst = activeRecord.journeyType === 'Payment-First';

    // Base stages
    const stages = [
      { id: 'landing', label: 'Partner Landing', desc: 'Customer entered from partner site', status: 'completed' },
      { id: 'selection', label: 'Product Selection', desc: `Selected ${product?.name || 'product'}`, status: 'completed' },
      { id: 'form', label: 'Form Filling', desc: 'Capturing underwriting fields', status: 'pending' },
      { id: 'payment', label: 'Payment gateway', desc: 'Awaiting premium credit', status: 'pending' },
      { id: 'issuance', label: 'Policy Issuance', desc: 'Secure policy registration', status: 'pending' }
    ];

    const fillStage = (id: string, status: 'completed' | 'failed' | 'pending' | 'warning', desc: string) => {
      const match = stages.find(s => s.id === id);
      if (match) {
        match.status = status;
        match.desc = desc;
      }
    };

    if (isPaymentFirst) {
      // Payment-First Flow: Visitors -> Selection -> Payment -> Form -> Issued
      // Swap order for display matching logic
      stages[2] = { id: 'payment', label: 'Payment Gateway', desc: 'Premium credit transaction', status: 'pending' };
      stages[3] = { id: 'form', label: 'Form Filling', desc: 'Underwriting fields capture', status: 'pending' };

      // Evaluate stages
      if (activeRecord.journeyStage === 'PaymentPending') {
        fillStage('payment', 'failed', activeRecord.failedReason || 'Payment failed or pending');
      } else if (activeRecord.journeyStage === 'FormFilling') {
        fillStage('payment', 'completed', 'Payment success: TXN logged');
        fillStage('form', 'warning', 'Paid successfully, but form data entry is incomplete');
      } else if (activeRecord.journeyStage === 'PolicyIssuancePending') {
        fillStage('payment', 'completed', 'Payment success');
        fillStage('form', 'completed', 'Form submitted & validated');
        fillStage('issuance', 'warning', 'API issuance delay: retrying sync');
      } else if (activeRecord.journeyStage === 'PolicyIssued') {
        fillStage('payment', 'completed', 'Payment success');
        fillStage('form', 'completed', 'Form validated');
        fillStage('issuance', 'completed', 'Policy registered: cert sent');
      }
    } else {
      // Standard Form-First Flow: Landing -> Selection -> Form -> Payment -> Issued
      if (activeRecord.journeyStage === 'FormFilling') {
        fillStage('form', 'warning', 'Form fill in progress or validation error');
      } else if (activeRecord.journeyStage === 'PaymentPending') {
        fillStage('form', 'completed', 'Form validated');
        fillStage('payment', 'warning', activeRecord.failedReason || 'Awaiting checkout authorization');
      } else if (activeRecord.journeyStage === 'PolicyIssuancePending') {
        fillStage('form', 'completed', 'Form validated');
        fillStage('payment', 'completed', 'Payment received');
        fillStage('issuance', 'warning', activeRecord.failedReason || 'Policy creation timeout in core system');
      } else if (activeRecord.journeyStage === 'PolicyIssued') {
        fillStage('form', 'completed', 'Form validated');
        fillStage('payment', 'completed', 'Payment received');
        fillStage('issuance', 'completed', 'Policy issued successfully');
      }
    }

    if (activeRecord.status === 'Failed') {
      // Mark current stage as failed
      if (activeRecord.policyStatus === 'Failed') {
        fillStage('issuance', 'failed', activeRecord.failedReason || 'Issuance failed');
      } else {
        fillStage('payment', 'failed', activeRecord.failedReason || 'Payment authorization failed');
      }
    }

    return stages;
  };

  const timelineStages = getTimelineStages();

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Unified Tracking Portal</h1>
        <p className="text-xs text-slate-400">Perform end-to-end lookup across customer, policy, payment gateway, claim history, and journey funnels.</p>
      </div>

      {/* Center Search Input */}
      <div className="glass-panel p-6 rounded-2xl max-w-2xl mx-auto space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Enter Policy Purchase Tracking ID... (e.g. TRK-10021, TRK-10024)"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 h-11 pl-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-slate-500 font-mono"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/10"
          >
            <Search className="w-4 h-4" /> Lookup ID
          </button>
        </form>

        <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
          <span>Search index status: <span className="text-emerald-400">Operational</span></span>
          <div className="flex gap-2">
            <span>Demo IDs:</span>
            <button onClick={() => { setSearchVal('TRK-10021'); }} className="text-emerald-400 hover:underline">TRK-10021 (Success)</button>
            <span>&bull;</span>
            <button onClick={() => { setSearchVal('TRK-10024'); }} className="text-yellow-400 hover:underline">TRK-10024 (Pending)</button>
            <span>&bull;</span>
            <button onClick={() => { setSearchVal('TRK-10026'); }} className="text-orange-400 hover:underline">TRK-10026 (Incomplete)</button>
          </div>
        </div>
      </div>

      {activeRecord ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1 & 2: Sub-entity Cards & timelines */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer & Policy summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer Profile card */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-2.5">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-4 h-4 text-emerald-400" /> Customer Account Profile
                  </h3>
                  {/* Mask toggle button per Section 22.6 */}
                  <button
                    onClick={() => setMaskCustomerData(!maskCustomerData)}
                    className="p-1 rounded bg-slate-900 border border-slate-800 text-[9px] text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                    title={shouldMask ? "Unlock unmasked viewer (restricted)" : "Mask sensitive fields"}
                  >
                    {shouldMask ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{shouldMask ? 'Unmask' : 'Mask'} Data</span>
                  </button>
                </div>

                {customer ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Name:</span>
                      <span className="text-slate-200 font-semibold">{customer.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Mobile Contact:</span>
                      <span className="text-slate-200 font-mono font-medium">
                        {shouldMask ? maskString(customer.mobile, 7) : customer.mobile}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Email Address:</span>
                      <span className="text-slate-200 font-medium">
                        {shouldMask ? maskString(customer.email, 3) : customer.email}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">National NID/Passport:</span>
                      <span className="text-slate-200 font-mono font-semibold">
                        {shouldMask ? maskString(customer.nidPassport, 3) : customer.nidPassport}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Error: Customer record not found.</p>
                )}
              </div>

              {/* Policy detail card */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="border-b border-slate-800/80 pb-2.5">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-400" /> Policy Configuration
                  </h3>
                </div>

                {policy && product ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Channel Product:</span>
                      <span className="text-slate-200 font-semibold">{product.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Underwriting Category:</span>
                      <span className="text-slate-200 font-medium">{policy.type}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Aggregate Premium:</span>
                      <span className="text-emerald-400 font-bold">BDT {activeRecord.premiumAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Issuance Status:</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        activeRecord.policyStatus === 'Issued' ? 'bg-emerald-500/10 text-emerald-400' :
                        activeRecord.policyStatus === 'Pending' ? 'bg-yellow-500/10 text-yellow-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        {activeRecord.policyStatus}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Error: Product details missing.</p>
                )}
              </div>
            </div>

            {/* Payment & Claims detail logs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Payment details */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="border-b border-slate-800/80 pb-2.5">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-emerald-400" /> Gateway Payment Details
                  </h3>
                </div>

                {payment ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Payment Gateway:</span>
                      <span className="text-slate-200 font-semibold">{payment.gateway}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Gateway Txn ID:</span>
                      <span className="text-slate-200 font-mono font-medium">{payment.transactionId}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Transaction Status:</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        payment.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' :
                        payment.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        {payment.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Payment Date:</span>
                      <span className="text-slate-300 font-mono">{new Date(payment.paymentDate).toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No payment logs logged for this transaction.</p>
                )}
              </div>

              {/* Claims status if any */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="border-b border-slate-800/80 pb-2.5">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertOctagon className="w-4 h-4 text-red-400" /> Linked Claims Audit
                  </h3>
                </div>

                {claim ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Claim Number:</span>
                      <span className="text-slate-200 font-semibold">{claim.claimNumber}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Claim Amount:</span>
                      <span className="text-slate-200 font-bold">BDT {claim.claimAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900/60 pb-1.5">
                      <span className="text-slate-500 font-medium">Review Status:</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        claim.status === 'Settled' || claim.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                        claim.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {claim.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-medium">Claim Registration:</span>
                      <span className="text-slate-300 font-mono">{new Date(claim.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-slate-500">
                    <ShieldCheck className="w-8 h-8 text-slate-700 mb-1" />
                    <p className="text-[10px] font-semibold text-slate-400">No Claims Logged</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">This customer has not registered any claims against this policy.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Notification logs stream */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800/80 pb-2.5">
                <Mail className="w-4 h-4 text-emerald-400" /> Auto-Generated Email & SMS Logs (Section 22.9)
              </h3>
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {linkedNotifications.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No notifications triggered for this transaction.</p>
                ) : (
                  linkedNotifications.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                            n.channel === 'SMS' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {n.channel}
                          </span>
                          <span className="font-semibold text-slate-200">{n.event}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-1">Recipient: {n.recipient}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[9px] font-bold text-emerald-400">Sent</span>
                        <p className="text-[8px] text-slate-500 mt-1">{new Date(n.sentTime).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Journey Timeline (Section 22.1) & Admin Actions logs */}
          <div className="space-y-6">
            {/* Visual Timeline Card */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800/80 pb-2.5">
                Purchase Journey Timeline
              </h3>
              
              <div className="relative pl-6 border-l border-slate-800 space-y-6 ml-2">
                {timelineStages.map((stage, idx) => {
                  const isCompleted = stage.status === 'completed';
                  const isFailed = stage.status === 'failed';
                  const isWarning = stage.status === 'warning';

                  return (
                    <div key={stage.id} className="relative">
                      {/* Circle Dot indicator */}
                      <span className={`absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full border border-slate-900 flex items-center justify-center z-10 ${
                        isCompleted ? 'bg-emerald-500 text-white' :
                        isFailed ? 'bg-red-500 text-white animate-pulse' :
                        isWarning ? 'bg-yellow-500 text-slate-900 animate-pulse' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {isCompleted && <CheckCircle className="w-3.5 h-3.5" />}
                        {isFailed && <XCircle className="w-3.5 h-3.5" />}
                        {isWarning && <Clock className="w-3.5 h-3.5" />}
                      </span>

                      <div>
                        <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                          {stage.label}
                          {isWarning && (
                            <span className="text-[8px] px-1 bg-yellow-500/10 text-yellow-400 font-bold rounded uppercase">
                              Drop-off / Issue
                            </span>
                          )}
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{stage.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Admin actions logs (Audit logs for this record) */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800/80 pb-2.5 flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-400" /> Linked Admin Actions
              </h3>

              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {linkedAuditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No admin logs recorded for this policy area.</p>
                ) : (
                  linkedAuditLogs.map((l) => (
                    <div key={l.id} className="p-2 bg-slate-950/40 border border-slate-800/80 rounded-xl text-[10px]">
                      <div className="flex justify-between items-center text-[8px] text-slate-500">
                        <span className="font-semibold text-slate-400">{l.userName} ({l.userRole})</span>
                        <span>{new Date(l.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="font-semibold text-slate-200 mt-1">{l.action}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Val: {l.newValue}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel p-16 rounded-2xl border border-slate-800 text-center max-w-xl mx-auto flex flex-col items-center justify-center my-6">
          <AlertOctagon className="w-12 h-12 text-slate-700 mb-3" />
          <h2 className="text-sm font-bold text-slate-300">No Transaction Active</h2>
          <p className="text-xs text-slate-500 mt-1.5 max-w-sm">
            Enter a unique customer tracking number above to run a deep index audit. Demo numbers like <code className="text-emerald-400 font-mono">TRK-10021</code> can be clicked above to mock values.
          </p>
        </div>
      )}
    </div>
  );
};
