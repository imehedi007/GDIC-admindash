'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Claim, ClaimDocument, User } from '@/data/mockData';
import { 
  Search, 
  UserCheck, 
  Calendar, 
  MessageSquare, 
  Eye, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Plus, 
  CornerDownRight, 
  ChevronRight,
  ClipboardList,
  AlertOctagon
} from 'lucide-react';

export const ClaimsView: React.FC = () => {
  const {
    currentUser,
    claims,
    users,
    partners,
    policies,
    customers,
    updateClaimStatus,
    addClaimNote,
    assignClaim,
    updateClaimDocStatus,
    hasAccess
  } = useApp();

  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [partnerFilter, setPartnerFilter] = useState('all');
  const [slaFilter, setSlaFilter] = useState('all');

  // Note entry state
  const [noteContent, setNoteContent] = useState('');
  const [isNotePublic, setIsNotePublic] = useState(false);

  // Rejection entry state
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);

  // Filter Claim Reviewers list
  const reviewersList = users.filter(u => u.role === 'Claim Reviewer' || u.role === 'GDIC Claim Admin');

  // Actions checks
  const canUpdateStatus = hasAccess('Claim Dashboard', 'update') || currentUser.role === 'GDIC Claim Admin';
  const canApproveReject = currentUser.role === 'Claim Approver' || currentUser.role === 'GDIC Claim Admin' || currentUser.role === 'Super Admin';
  const canRecommend = currentUser.role === 'Claim Reviewer' || currentUser.role === 'GDIC Claim Admin';
  const canAddNotes = currentUser.role.includes('Claim') || currentUser.role.includes('Admin');

  // Filter logic
  const claimList = claims.filter(c => {
    // Partner restrictions: Partner users only see claims from their own partner
    if (currentUser.role.startsWith('Partner ') && c.partnerId !== currentUser.partnerId) {
      return false;
    }

    const customer = customers.find(cust => cust.id === c.customerId);
    const partner = partners.find(p => p.id === c.partnerId);
    const policy = policies.find(pol => pol.id === c.policyId);

    const matchesSearch = 
      c.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (partner?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (policy?.name || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesPartner = partnerFilter === 'all' || c.partnerId === partnerFilter;
    
    let matchesSla = true;
    if (slaFilter === 'breached') matchesSla = c.isSlaBreached;
    if (slaFilter === 'warning') matchesSla = !c.isSlaBreached && c.slaBreachHours < 24 && c.slaBreachHours > 0;
    if (slaFilter === 'normal') matchesSla = !c.isSlaBreached && c.slaBreachHours >= 24;

    return matchesSearch && matchesStatus && matchesPartner && matchesSla;
  });

  const handleSelectClaim = (c: Claim) => {
    setSelectedClaim(c);
    setShowRejectBox(false);
    setRejectionReason('');
    setNoteContent('');
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim || !noteContent.trim()) return;
    addClaimNote(selectedClaim.id, noteContent.trim(), isNotePublic);
    
    // Refresh local selectedClaim representation
    const freshClaim = claims.find(c => c.id === selectedClaim.id);
    if (freshClaim) {
      // simulate note inclusion
      setSelectedClaim({
        ...freshClaim,
        notes: [
          ...freshClaim.notes,
          {
            id: `note-${Date.now()}`,
            author: currentUser.name,
            role: currentUser.role,
            content: noteContent.trim(),
            timestamp: new Date().toISOString(),
            isCustomerVisible: isNotePublic
          }
        ]
      });
    }
    setNoteContent('');
  };

  const handleStatusChange = (status: Claim['status'], comment?: string) => {
    if (!selectedClaim) return;
    updateClaimStatus(selectedClaim.id, status, comment);
    setSelectedClaim(prev => prev ? { ...prev, status, rejectionReason: status === 'Rejected' ? comment : prev.rejectionReason } : null);
    setShowRejectBox(false);
  };

  const handleAssignReviewer = (reviewerId: string | null) => {
    if (!selectedClaim) return;
    assignClaim(selectedClaim.id, reviewerId);
    setSelectedClaim(prev => prev ? { ...prev, assignedTo: reviewerId } : null);
  };

  const handleDocStatusToggle = (docId: string, status: ClaimDocument['status']) => {
    if (!selectedClaim) return;
    updateClaimDocStatus(selectedClaim.id, docId, status);
    setSelectedClaim(prev => {
      if (!prev) return null;
      const docs = prev.documents.map(d => d.id === docId ? { ...d, status } : d);
      return { ...prev, documents: docs };
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Claims Settlement Pipeline</h1>
        <p className="text-xs text-slate-400">View active claims, check documents checklist, submit reviewer audit notes, and log approvals.</p>
      </div>

      {/* Main interface split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Filter and Claim Ledger List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search claim, tracking, customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-9 pr-4 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Missing Documents Requested">Missing Docs</option>
                <option value="Recommended for Approval">Recommended Approval</option>
                <option value="Recommended for Rejection">Recommended Rejection</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Settlement Processing">Settlement Proc</option>
                <option value="Settled">Settled</option>
              </select>

              {!currentUser.role.startsWith('Partner') && (
                <select
                  value={partnerFilter}
                  onChange={(e) => setPartnerFilter(e.target.value)}
                  className="h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Partners</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}

              <select
                value={slaFilter}
                onChange={(e) => setSlaFilter(e.target.value)}
                className="h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="all">All SLAs</option>
                <option value="breached">SLA Breached</option>
                <option value="warning">SLA Alert (&lt;24h)</option>
                <option value="normal">Normal SLA</option>
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/20 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="p-4">Claim Details</th>
                    <th className="p-4">Linked tracking</th>
                    <th className="p-4">Assigned reviewer</th>
                    <th className="p-4">Claim Amount</th>
                    <th className="p-4">SLA status</th>
                    <th className="p-4">Workflow status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {claimList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No claims matched the filter query.
                      </td>
                    </tr>
                  ) : (
                    claimList.map((c) => {
                      const customer = customers.find(cust => cust.id === c.customerId);
                      const assignedUser = users.find(u => u.id === c.assignedTo);
                      
                      const isSelected = selectedClaim?.id === c.id;

                      return (
                        <tr
                          key={c.id}
                          onClick={() => handleSelectClaim(c)}
                          className={`hover:bg-slate-900/30 transition-colors cursor-pointer ${
                            isSelected ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/5' : ''
                          }`}
                        >
                          <td className="p-4">
                            <div className="font-semibold text-slate-200">{c.claimNumber}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{customer?.name || 'Loading Customer'}</div>
                          </td>
                          <td className="p-4 font-mono font-medium text-slate-300">{c.trackingNumber}</td>
                          <td className="p-4 text-slate-400">
                            {assignedUser ? assignedUser.name : (
                              <span className="text-[10px] text-yellow-500/80 font-medium">Unassigned</span>
                            )}
                          </td>
                          <td className="p-4 font-bold text-slate-200">BDT {c.claimAmount.toLocaleString()}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-1.5">
                              {c.isSlaBreached ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">
                                  <AlertCircle className="w-2.5 h-2.5" /> BREACHED
                                </span>
                              ) : c.slaBreachHours < 24 ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                                  <Clock className="w-2.5 h-2.5" /> {c.slaBreachHours}h warning
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-medium">{c.slaBreachHours}h left</span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                              c.status === 'Settled' || c.status === 'Approved'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : c.status === 'Rejected'
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                : c.status === 'Missing Documents Requested'
                                ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Claim Processor detail cards */}
        <div className="lg:col-span-1">
          {selectedClaim ? (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-5 backdrop-blur-xl sticky top-20">
              {/* Card Title */}
              <div className="flex justify-between items-start border-b border-slate-800/80 pb-3">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Processing Queue</span>
                  <h2 className="text-sm font-bold text-slate-200 mt-0.5">{selectedClaim.claimNumber}</h2>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  selectedClaim.status === 'Settled' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-900 border border-slate-800 text-slate-300'
                }`}>
                  {selectedClaim.status}
                </span>
              </div>

              {/* Assignment Controls */}
              {(currentUser.role === 'GDIC Claim Admin' || currentUser.role === 'Super Admin') && (
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> Assign Claim Case Officer
                  </label>
                  <select
                    value={selectedClaim.assignedTo || ''}
                    onChange={(e) => handleAssignReviewer(e.target.value || null)}
                    className="w-full h-8 px-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {reviewersList.map(r => (
                      <option key={r.id} value={r.id}>{r.name} ({r.role})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Documents Checklist Checklist (Section 22.10) */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ClipboardList className="w-3.5 h-3.5 text-slate-400" /> Underwriting Documents checklist
                </p>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {selectedClaim.documents.map((doc) => (
                    <div key={doc.id} className="p-2 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                      <div className="overflow-hidden">
                        <p className="font-semibold text-slate-200 truncate">{doc.name}</p>
                        <span className="text-[9px] text-slate-500 uppercase">{doc.type}</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {canUpdateStatus ? (
                          <>
                            <button
                              onClick={() => handleDocStatusToggle(doc.id, 'Approved')}
                              className={`p-1 rounded ${doc.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-slate-800 text-slate-500'}`}
                              title="Approve Document"
                            >
                              <CheckCircle className="w-4.5 h-4.5" />
                            </button>
                            <button
                              onClick={() => handleDocStatusToggle(doc.id, 'Rejected')}
                              className={`p-1 rounded ${doc.status === 'Rejected' ? 'bg-red-500/20 text-red-400' : 'hover:bg-slate-800 text-slate-500'}`}
                              title="Reject Document"
                            >
                              <XCircle className="w-4.5 h-4.5" />
                            </button>
                          </>
                        ) : (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            doc.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                            doc.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {doc.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workflow Actions Buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-800/60">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Workflow Transitions</p>
                <div className="grid grid-cols-2 gap-2">
                  {/* Claim Reviewer actions: Recommendations */}
                  {canRecommend && (
                    <>
                      <button
                        onClick={() => handleStatusChange('Recommended for Approval')}
                        disabled={selectedClaim.status === 'Recommended for Approval'}
                        className="py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-emerald-500/30 text-[10px] font-bold text-emerald-400 rounded-xl transition-all cursor-pointer disabled:opacity-40"
                      >
                        Recommend Approval
                      </button>
                      <button
                        onClick={() => handleStatusChange('Recommended for Rejection')}
                        disabled={selectedClaim.status === 'Recommended for Rejection'}
                        className="py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-red-500/30 text-[10px] font-bold text-red-400 rounded-xl transition-all cursor-pointer disabled:opacity-40"
                      >
                        Recommend Rejection
                      </button>
                    </>
                  )}

                  {/* Claim Approver / Admin actions: Final updates */}
                  {canApproveReject && (
                    <>
                      <button
                        onClick={() => handleStatusChange('Approved')}
                        disabled={['Approved', 'Settled', 'Settlement Processing'].includes(selectedClaim.status)}
                        className="py-2 bg-emerald-500 hover:bg-emerald-600 text-[10px] font-bold text-white rounded-xl transition-all cursor-pointer disabled:opacity-40"
                      >
                        Final Approve Case
                      </button>
                      <button
                        onClick={() => setShowRejectBox(true)}
                        disabled={['Approved', 'Settled', 'Settlement Processing', 'Rejected'].includes(selectedClaim.status)}
                        className="py-2 bg-red-500 hover:bg-red-600 text-[10px] font-bold text-white rounded-xl transition-all cursor-pointer disabled:opacity-40"
                      >
                        Reject Claim
                      </button>
                    </>
                  )}

                  {/* Operations & Finance action: Settlement */}
                  {((currentUser.role === 'GDIC Finance User' || currentUser.role === 'GDIC Claim Admin') && selectedClaim.status === 'Approved') && (
                    <button
                      onClick={() => handleStatusChange('Settlement Processing')}
                      className="col-span-2 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-[10px] font-bold text-white rounded-xl transition-all cursor-pointer"
                    >
                      Initialize EFT Settlement
                    </button>
                  )}
                  {((currentUser.role === 'GDIC Finance User' || currentUser.role === 'GDIC Claim Admin') && selectedClaim.status === 'Settlement Processing') && (
                    <button
                      onClick={() => handleStatusChange('Settled')}
                      className="col-span-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-[10px] font-bold text-white rounded-xl transition-all cursor-pointer"
                    >
                      Record EFT Settled Status
                    </button>
                  )}

                  {/* Missing doc requests */}
                  {canUpdateStatus && (
                    <button
                      onClick={() => handleStatusChange('Missing Documents Requested')}
                      disabled={selectedClaim.status === 'Missing Documents Requested'}
                      className="col-span-2 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[10px] font-bold text-orange-400 rounded-xl transition-all cursor-pointer disabled:opacity-40"
                    >
                      Flag Missing Documents & Notify
                    </button>
                  )}
                </div>

                {/* Rejection input box */}
                {showRejectBox && (
                  <div className="mt-3 p-3 rounded-xl bg-red-500/5 border border-red-500/20 space-y-2">
                    <textarea
                      placeholder="Specify rejection comments..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 h-16"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setShowRejectBox(false)}
                        className="px-2.5 py-1 text-[9px] font-bold bg-slate-800 text-slate-400 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleStatusChange('Rejected', rejectionReason)}
                        className="px-2.5 py-1 text-[9px] font-bold bg-red-500 text-white rounded"
                      >
                        Confirm Rejection
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Notes Stream (Section 8.3) */}
              <div className="space-y-3 pt-3 border-t border-slate-800/60">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Claim Auditing & Remarks Stream
                </p>

                {/* Note Log List */}
                <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                  {selectedClaim.notes.length === 0 ? (
                    <p className="text-slate-500 text-[10px] italic">No auditing remarks entered.</p>
                  ) : (
                    selectedClaim.notes.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl border ${
                          n.isCustomerVisible 
                            ? 'bg-emerald-500/5 border-emerald-500/10' 
                            : 'bg-slate-900/60 border-slate-800/80'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[8px] text-slate-500">
                          <span className="font-semibold text-slate-400">{n.author} ({n.role})</span>
                          <span>{new Date(n.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-1 font-medium leading-relaxed">{n.content}</p>
                        <div className="mt-1 flex items-center gap-1 text-[8px] font-bold">
                          {n.isCustomerVisible ? (
                            <span className="text-emerald-400 font-medium">Customer/Partner Visible</span>
                          ) : (
                            <span className="text-slate-500">Internal Audit Note</span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note form */}
                {canAddNotes && (
                  <form onSubmit={handleAddNoteSubmit} className="space-y-2">
                    <textarea
                      placeholder="Add case observation remark..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 h-14"
                    />
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-[9px] text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isNotePublic}
                          onChange={(e) => setIsNotePublic(e.target.checked)}
                          className="rounded border-slate-800 text-emerald-500 focus:ring-0 w-3 h-3 bg-slate-950"
                        />
                        <span>Visible to Customer / Partner</span>
                      </label>
                      <button
                        type="submit"
                        className="px-3 py-1 bg-slate-900 border border-slate-800 text-[10px] font-bold hover:bg-slate-800 text-slate-200 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-400" /> Log Remark
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-500 flex flex-col items-center justify-center min-h-[300px]">
              <AlertOctagon className="w-10 h-10 text-slate-700 mb-3" />
              <p className="text-xs font-semibold text-slate-400">Select a Claim Record</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                Click on any claim in the pipeline queue on the left to load its document checklists, reviewer notes, and approve actions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
