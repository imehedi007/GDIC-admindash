'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Shield, ArrowRight, User, Users, Lock, Landmark, Laptop } from 'lucide-react';

export default function LoginPage() {
  const { users, loginUser } = useApp();
  const router = useRouter();

  const handleSelectUser = (userId: string) => {
    const success = loginUser(userId);
    if (success) {
      router.push('/dashboard');
    }
  };

  // Group users for clean presentation
  const gdicAdmins = users.filter(u => ['Super Admin', 'GDIC Business Admin', 'GDIC Digital Operations User'].includes(u.role));
  const gdicSpecialists = users.filter(u => ['GDIC Finance User', 'GDIC Claim Admin', 'Claim Reviewer', 'Claim Approver'].includes(u.role));
  const partnerUsers = users.filter(u => u.role.startsWith('Partner'));
  const auditorsAndOthers = users.filter(u => ['Auditor', 'Read-only Viewer'].includes(u.role));

  const roleAccessMap: Record<string, React.ReactNode[]> = {
    'Super Admin': [
      <><strong>Full access</strong> to all dashboards & configurations</>,
      <><strong>Manage</strong> Users, Partners, Policies & Roles</>,
      <>Authorize <strong>Maker-Checker</strong> & data exports</>
    ],
    'GDIC Business Admin': [
      <>GDIC, Partner & Finance <strong>Dashboards</strong></>,
      <><strong>Manage</strong> Partners, Policies & Products</>,
      <>Maker requests & report <strong>exports</strong></>
    ],
    'GDIC Digital Operations User': [
      <>View dashboards & check <strong>health logs</strong></>,
      <>Initiate <strong>Partner & Policy</strong> updates</>,
      <>Limited data export privileges</>
    ],
    'GDIC Finance User': [
      <>Finance Dashboard & <strong>Payments ledger</strong></>,
      <>View partner revenues & gateway configs</>,
      <>Full finance <strong>data export</strong> rights</>
    ],
    'GDIC Claim Admin': [
      <>Claims dashboard & <strong>full queue control</strong></>,
      <>Manage Claim Reviewers/Approvers</>,
      <>Approve/Reject <strong>high-value claims</strong></>
    ],
    'Claim Reviewer': [
      <>Process claims queue & <strong>verify docs</strong></>,
      <>Add reviewer notes & request docs</>,
      <>Export claim queue data sheets</>
    ],
    'Claim Approver': [
      <>Review claim logs & assign recommendations</>,
      <>Authorize final <strong>Claim Approval/Rejection</strong></>,
      <>Settle cases & record resolution logs</>
    ],
    'Partner Admin': [
      <><strong>Strict isolation:</strong> View own Partner Dashboard</>,
      <>Submit & track claims for <strong>own customers</strong></>,
      <>Manage own partner-scope users</>
    ],
    'Auditor': [
      <>Audit Dashboard & <strong>full System logs</strong></>,
      <>Verify role-permission matrix settings</>,
      <>Full export of action trails & reports</>
    ],
    'Read-only Viewer': [
      <>Read-only view of <strong>GDIC & Partner</strong> Dashboards</>,
      <>Check system settings & active policies</>,
      <>No exports, creations, or modifications</>
    ]
  };

  const UserCard = ({ user }: { user: typeof users[0] }) => {
    const accesses = roleAccessMap[user.role] || [];
    return (
      <button
        onClick={() => handleSelectUser(user.id)}
        className="w-full text-left p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:bg-slate-800/50 hover:border-emerald-500/40 transition-all group flex flex-col justify-between hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5 cursor-pointer"
      >
        <div className="w-full">
          <div className="flex items-center gap-3 w-full">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden w-full">
              <p className="text-xs font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors truncate">
                {user.name}
              </p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                {user.role} {user.partnerId ? `(${user.partnerId.replace('part-', '').toUpperCase()})` : ''}
              </p>
            </div>
          </div>
          
          {/* Access Bullet Points */}
          {accesses.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-[9px] text-slate-400 list-disc list-inside border-t border-slate-850 pt-2.5">
              {accesses.map((acc, idx) => (
                <li key={idx} className="leading-relaxed list-item pl-0.5 text-slate-300">
                  <span className="text-slate-400 font-normal">{acc}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        
        <div className="mt-3.5 pt-2 border-t border-slate-800/80 w-full flex justify-between items-center text-[9px] text-slate-500">
          <span className="truncate">{user.email}</span>
          <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#090b11] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden select-none">
      {/* Background radial glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-100">
          GDIC Digital Control Hub
        </h2>
        <p className="mt-2 text-xs text-slate-400 font-medium">
          Green Delta Insurance PLC &bull; Digital Insurance RBAC Operations Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-5xl z-10 px-4">
        <div className="bg-slate-950/40 backdrop-blur-xl border border-slate-800/80 p-6 sm:p-8 rounded-2xl shadow-2xl">
          <div className="mb-6 bg-slate-900/40 border border-slate-800/60 p-4 rounded-xl flex items-start gap-3">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Interactive Role-Based Access Simulation
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Select one of the mock personas below to simulate login credentials. The portal will automatically load the specific dashboard, data visibility, search levels, settings queue, and menus matching that role&apos;s permissions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Column 1: GDIC Business Admins */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
                <Laptop className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">GDIC Operations</h3>
              </div>
              <div className="space-y-2">
                {gdicAdmins.map(u => <UserCard key={u.id} user={u} />)}
              </div>
            </div>

            {/* Column 2: GDIC Claims & Finance */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
                <Landmark className="w-4 h-4 text-teal-400" />
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Claims & Finance</h3>
              </div>
              <div className="space-y-2">
                {gdicSpecialists.map(u => <UserCard key={u.id} user={u} />)}
              </div>
            </div>

            {/* Column 3: Partner Users */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
                <Users className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Partner Users</h3>
              </div>
              <div className="space-y-2">
                {partnerUsers.map(u => <UserCard key={u.id} user={u} />)}
              </div>
            </div>

            {/* Column 4: Auditors / Read-only */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
                <User className="w-4 h-4 text-slate-400" />
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Auditing & Strategy</h3>
              </div>
              <div className="space-y-2">
                {auditorsAndOthers.map(u => <UserCard key={u.id} user={u} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
