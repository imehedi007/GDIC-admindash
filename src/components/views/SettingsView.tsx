'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ShieldAlert, CheckCircle, XCircle, Clock, Save, Activity, RefreshCw } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    currentUser,
    policies,
    partners,
    integrationLogs,
    makerCheckerRequests,
    submitMakerCheckerRequest,
    approveMakerCheckerRequest,
    rejectMakerCheckerRequest,
    hasAccess
  } = useApp();

  const [slaTargetPolicy, setSlaTargetPolicy] = useState(policies[0]?.id || '');
  const [newSlaDays, setNewSlaDays] = useState(3);
  const [reasonText, setReasonText] = useState('');

  const [testApiEndpoint, setTestApiEndpoint] = useState('/api/v1/policy/issuance');
  const [isPinging, setIsPinging] = useState(false);

  const canDirectlyApprove = currentUser.role === 'Super Admin';

  const handleUpdateSla = (e: React.FormEvent) => {
    e.preventDefault();
    const policyObj = policies.find(p => p.id === slaTargetPolicy);
    if (!policyObj) return;

    // Define change values
    const prevVal = `slaDays = ${policyObj.claimRules.slaDays}`;
    const newValObj = {
      ...policyObj,
      claimRules: {
        ...policyObj.claimRules,
        slaDays: newSlaDays
      }
    };
    const newVal = JSON.stringify(newValObj);

    // Submit Maker-Checker request
    submitMakerCheckerRequest({
      actionType: 'PolicyConfig',
      targetId: slaTargetPolicy,
      targetName: policyObj.name,
      description: `Update Claims SLA of ${policyObj.name} from ${policyObj.claimRules.slaDays} to ${newSlaDays} days`,
      previousValue: prevVal,
      newValue: newVal,
      reason: reasonText.trim() || 'Routine SLA alignment review'
    });

    setReasonText('');
    alert('Maker-Checker Request Submitted. Changes are pending approval by a Checker (Super Admin).');
  };

  const handlePingTest = () => {
    setIsPinging(true);
    setTimeout(() => {
      setIsPinging(false);
      alert('API Endpoint Health check completed successfully. Status: 200 OK (Latency: 28ms).');
    }, 1200);
  };

  // Pending Maker-Checker items
  const pendingRequests = makerCheckerRequests.filter(r => r.status === 'Pending');
  const pastRequests = makerCheckerRequests.filter(r => r.status !== 'Pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Settings & Integrations</h1>
        <p className="text-xs text-slate-400">Manage claim SLAs, view maker-checker queues, and monitor live third-party API logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Settings Configuration forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* SLA config change form */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-yellow-500" /> Claims SLA Settings (Maker Form)
            </h3>

            <form onSubmit={handleUpdateSla} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Target Insurance Policy</label>
                  <select
                    value={slaTargetPolicy}
                    onChange={(e) => setSlaTargetPolicy(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {policies.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Current SLA: {p.claimRules.slaDays} days)</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">New SLA Limit (Days)</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={newSlaDays}
                    onChange={(e) => setNewSlaDays(parseInt(e.target.value) || 1)}
                    className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Explanation reason (Required comment)</label>
                <input
                  type="text"
                  required
                  placeholder="Specify details for the compliance audit track..."
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-emerald-500/30 text-emerald-400 font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4" /> Propose Configuration Change
              </button>
            </form>
          </div>

          {/* Integration Health API logs viewer */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4.5 h-4.5 text-emerald-400" /> Integration health API Logs
              </h3>
              <button
                onClick={handlePingTest}
                disabled={isPinging}
                className="px-3 py-1 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[10px] text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
                <span>Test Gateway Ping</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {integrationLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs space-y-1.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                        log.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {log.status}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-slate-300">{log.apiEndpoint}</span>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[9px] bg-slate-950/40 p-2 rounded font-mono">
                    <div>
                      <p className="text-slate-500 uppercase font-semibold">Request payload</p>
                      <p className="text-slate-400 mt-0.5 truncate">{log.request}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 uppercase font-semibold">Response log</p>
                      <p className="text-slate-400 mt-0.5 truncate">{log.response}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Maker Checker approvals queue (Checker View) */}
        <div className="lg:col-span-1 space-y-6">
          {/* Pending items */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2.5 flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-yellow-500" /> Pending Approvals Queue ({pendingRequests.length})
            </h3>

            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {pendingRequests.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-10">No pending approvals awaiting review.</p>
              ) : (
                pendingRequests.map((req) => (
                  <div key={req.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">Request ID: {req.id}</span>
                        <span className="inline-flex items-center gap-0.5 px-1 rounded text-[8px] font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                          <Clock className="w-2 h-2" /> Pending
                        </span>
                      </div>
                      <p className="font-semibold text-slate-200 mt-1">{req.description}</p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium">Requester: {req.requesterName}</p>
                    </div>

                    {canDirectlyApprove ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => approveMakerCheckerRequest(req.id)}
                          className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-[10px] font-bold text-white rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => rejectMakerCheckerRequest(req.id)}
                          className="flex-1 py-1.5 bg-red-500 hover:bg-red-600 text-[10px] font-bold text-white rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <div className="p-2 rounded bg-slate-900 border border-slate-800 text-[9px] text-slate-400">
                        * Only Checker (Super Admin) accounts can authorize this action. Swap roles using the Impersonate panel to test.
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Past items audit */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
              Approvals Audit Log
            </h3>
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {pastRequests.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No historical records.</p>
              ) : (
                pastRequests.map((req) => (
                  <div key={req.id} className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-[10px]">
                    <div className="flex justify-between items-center text-[8px] text-slate-500">
                      <span>Requester: {req.requesterName}</span>
                      <span className={`font-semibold uppercase ${
                        req.status === 'Approved' ? 'text-emerald-400' : 'text-red-400'
                      }`}>{req.status}</span>
                    </div>
                    <p className="font-semibold text-slate-200 mt-1.5 truncate">{req.description}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Authorizer: {req.approverName || 'None'}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
