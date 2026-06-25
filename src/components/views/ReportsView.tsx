'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FileText, Download, Calendar, Mail, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { currentUser, partners, policies, addAuditLog } = useApp();

  const [selectedFormat, setSelectedFormat] = useState<'CSV' | 'Excel' | 'PDF'>('CSV');
  const [reportType, setReportType] = useState('financial');
  const [selectedPartner, setSelectedPartner] = useState('all');
  const [selectedPolicy, setSelectedPolicy] = useState('all');

  // Scheduler States
  const [schedulerReportType, setSchedulerReportType] = useState('business');
  const [schedulerFreq, setSchedulerFreq] = useState('weekly');
  const [schedulerEmail, setSchedulerEmail] = useState('');
  const [scheduledJobs, setScheduledJobs] = useState([
    { id: 'job-1', report: 'Weekly Claims SLA Summary', frequency: 'Weekly (Every Monday)', recipient: 'claims-audit@greendelta.com.bd', status: 'Active' },
    { id: 'job-2', report: 'Monthly Gross Premium Yields', frequency: 'Monthly (1st Day)', recipient: 'finance-directors@greendelta.com.bd', status: 'Active' }
  ]);

  const [isExporting, setIsExporting] = useState(false);
  const [showApprovalPrompt, setShowApprovalPrompt] = useState(false);

  const handleExportSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check for sensitive exports per Section 22.7 (e.g. cross-partner detailed metrics)
    const isSensitive = reportType === 'financial' && selectedPartner === 'all' && !currentUser.role.startsWith('Partner');
    
    if (isSensitive && currentUser.role !== 'Super Admin') {
      setShowApprovalPrompt(true);
      return;
    }

    triggerMockDownload();
  };

  const triggerMockDownload = () => {
    setShowApprovalPrompt(false);
    setIsExporting(true);

    const partnerName = selectedPartner === 'all' ? 'All Partners' : partners.find(p => p.id === selectedPartner)?.name || selectedPartner;
    const policyName = selectedPolicy === 'all' ? 'All Policies' : policies.find(p => p.id === selectedPolicy)?.name || selectedPolicy;

    setTimeout(() => {
      setIsExporting(false);
      
      // Log audit trail event
      addAuditLog(
        'Data Report Export',
        'Reports',
        '',
        `Exported ${reportType.toUpperCase()} report in ${selectedFormat} format (${partnerName}, ${policyName})`,
        { reason: 'User requested manual spreadsheet export' }
      );

      alert(`Report generated successfully! Mock download triggered for GDIC_${reportType}_report.${selectedFormat.toLowerCase()}`);
    }, 1500);
  };

  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulerEmail.trim()) return;

    const reportLabel = 
      schedulerReportType === 'business' ? 'Weekly Channel Conversions' :
      schedulerReportType === 'financial' ? 'Monthly Gross Premium Yields' : 'Claims Turnaround SLA';

    const freqLabel = schedulerFreq === 'weekly' ? 'Weekly (Every Monday)' : 'Monthly (1st Day)';

    const newJob = {
      id: `job-${Date.now()}`,
      report: reportLabel,
      frequency: freqLabel,
      recipient: schedulerEmail.trim(),
      status: 'Active'
    };

    setScheduledJobs((prev) => [newJob, ...prev]);
    setSchedulerEmail('');
    
    addAuditLog('Schedule Creation', 'Reports', '', `Configured automated schedule for '${reportLabel}' directed to ${newJob.recipient}`);
    alert(`Automated report scheduler job configured successfully for ${newJob.recipient}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100 font-sans">Report Center</h1>
        <p className="text-xs text-slate-400">Generate spreadsheets, trigger manual data exports, and configure automatic reporting schedules.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Report generator layout */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <FileText className="w-4.5 h-4.5 text-emerald-400" /> Document Exporter
            </h3>

            <form onSubmit={handleExportSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Select Report Type</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="financial">Gross Premium & Finance yields</option>
                    <option value="business">Aggregate Channel Conversions</option>
                    <option value="claims">Claims SLA turnaround times</option>
                    <option value="audits">Compliance Action Audit trails</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Export format</label>
                  <div className="flex gap-2">
                    {(['CSV', 'Excel', 'PDF'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setSelectedFormat(fmt)}
                        className={`flex-1 h-9 rounded-lg font-bold border transition-all cursor-pointer ${
                          selectedFormat === fmt
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data isolation filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/60">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Partner Filter Scope</label>
                  {currentUser.role.startsWith('Partner') ? (
                    <input
                      type="text"
                      disabled
                      value={currentUser.partnerId?.replace('part-', '').toUpperCase()}
                      className="w-full h-9 px-3 rounded-lg bg-slate-950/40 border border-slate-900 text-slate-400"
                    />
                  ) : (
                    <select
                      value={selectedPartner}
                      onChange={(e) => setSelectedPartner(e.target.value)}
                      className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="all">All Partners</option>
                      {partners.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Target Insurance policy</label>
                  <select
                    value={selectedPolicy}
                    onChange={(e) => setSelectedPolicy(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="all">All Policies</option>
                    {policies.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={isExporting}
                className="w-full h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/10 disabled:opacity-50"
              >
                {isExporting ? (
                  <>Processing compilation...</>
                ) : (
                  <>
                    <Download className="w-4 h-4" /> Generate and Export Report
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Export Approval prompt per Section 22.7 */}
          {showApprovalPrompt && (
            <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20 flex gap-3 items-start animate-pulse-subtle">
              <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-wider">Export Authorization Required</h4>
                <p className="text-[10px] text-slate-400">
                  Exporting aggregated financial data across all partners is classified as a sensitive operation. As an operator ({currentUser.role}), your request has been logged. Checker approval is required.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={triggerMockDownload}
                    className="px-2.5 py-1 text-[9px] font-bold bg-yellow-500 text-slate-950 rounded hover:bg-yellow-400 transition-colors"
                  >
                    Bypass for Demo (Simulate checker approve)
                  </button>
                  <button
                    onClick={() => setShowApprovalPrompt(false)}
                    className="px-2.5 py-1 text-[9px] font-bold bg-slate-900 border border-slate-800 text-slate-400 rounded hover:text-slate-300"
                  >
                    Cancel Export
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Report Scheduler configuration sidebar (Section 22.14) */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create schedule */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2.5 flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-indigo-400" /> Report Automation Scheduler
            </h3>

            <form onSubmit={handleCreateSchedule} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Report Template</label>
                <select
                  value={schedulerReportType}
                  onChange={(e) => setSchedulerReportType(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="business">Weekly Channel Conversions</option>
                  <option value="financial">Monthly Gross Premium Yields</option>
                  <option value="claims">Claims Turnaround SLA</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Frequency Interval</label>
                <select
                  value={schedulerFreq}
                  onChange={(e) => setSchedulerFreq(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="weekly">Weekly (Every Monday)</option>
                  <option value="monthly">Monthly (1st Day of Month)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Distribution Email List</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. audit-committee@greendelta.com.bd"
                  value={schedulerEmail}
                  onChange={(e) => setSchedulerEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full h-9 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-emerald-500/30 text-emerald-400 font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Mail className="w-4 h-4" /> Save Schedule Job
              </button>
            </form>
          </div>

          {/* Active scheduled jobs checklist */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2">
              Active scheduled jobs
            </h3>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {scheduledJobs.map((job) => (
                <div key={job.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-200">{job.report}</span>
                    <span className="text-[8px] font-bold uppercase bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded">
                      {job.status}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-500">{job.frequency}</p>
                  <p className="text-[9px] text-slate-400 italic">Recipient: {job.recipient}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
