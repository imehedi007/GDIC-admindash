'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { User, Partner } from '@/data/mockData';
import { FolderLock, Plus, ShieldCheck, UserPlus, ToggleLeft, ToggleRight, Check, Eye } from 'lucide-react';

export const UsersRolesView: React.FC = () => {
  const {
    currentUser,
    users,
    partners,
    updateUser,
    createUser,
    hasAccess
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create User form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserMobile, setNewUserMobile] = useState('');
  const [newUserRole, setNewUserRole] = useState('Claim Reviewer');
  const [newUserDept, setNewUserDept] = useState('Claims');
  const [newUserPartnerId, setNewUserPartnerId] = useState('');

  // Selected User for role viewing
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const canManageUsers = hasAccess('User Management') || currentUser.role === 'Super Admin';

  const filteredUsers = users.filter((u) => {
    if (currentUser.role === 'Super Admin' || currentUser.role === 'Auditor') {
      return true;
    }
    if (currentUser.role === 'GDIC Business Admin') {
      return u.partnerId === null;
    }
    if (currentUser.role === 'GDIC Claim Admin') {
      return u.partnerId === null && (u.role.includes('Claim') || u.role.includes('Review') || u.role.includes('Approv'));
    }
    if (currentUser.role.startsWith('Partner')) {
      return u.partnerId === currentUser.partnerId;
    }
    return false;
  });

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const assignedPartnerId = currentUser.role.startsWith('Partner')
      ? currentUser.partnerId
      : (newUserRole.startsWith('Partner') && newUserPartnerId ? newUserPartnerId : null);

    createUser({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      mobile: newUserMobile.trim() || '+8801700000000',
      role: newUserRole,
      department: newUserDept,
      partnerId: assignedPartnerId,
      status: 'active'
    });

    // Reset Form
    setNewUserName('');
    setNewUserEmail('');
    setNewUserMobile('');
    setNewUserRole('Claim Reviewer');
    setNewUserDept('Claims');
    setNewUserPartnerId('');
    setShowCreateModal(false);
  };

  const handleToggleUserStatus = (u: User) => {
    if (!canManageUsers) return;
    const newStatus = u.status === 'active' ? 'inactive' as const : 'active' as const;
    updateUser(u.id, { status: newStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 font-sans">Role-Based Access Control (RBAC)</h1>
          <p className="text-xs text-slate-400 font-medium">Verify system credentials, edit user states, and audit module permission sets.</p>
        </div>
        
        {canManageUsers && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/10"
          >
            <UserPlus className="w-4 h-4" /> Add System User
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* User Accounts ledger */}
        <div className="lg:col-span-2 glass-panel rounded-2xl overflow-hidden border border-slate-800">
          <div className="p-4 border-b border-slate-800 bg-slate-900/10">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">User Directory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/30 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <th className="p-4">Name / Contact</th>
                  <th className="p-4">Assigned Role</th>
                  <th className="p-4">Affiliation</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {filteredUsers.map((u) => {
                  const isCurrentUser = u.id === currentUser.id;
                  const isSelected = selectedUser?.id === u.id;

                  return (
                    <tr
                      key={u.id}
                      onClick={() => setSelectedUser(u)}
                      className={`hover:bg-slate-900/20 transition-colors cursor-pointer ${
                        isSelected ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/5' : ''
                      }`}
                    >
                      <td className="p-4">
                        <div className="font-semibold text-slate-200">{u.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{u.email}</div>
                      </td>
                      <td className="p-4 text-slate-300 font-medium">{u.role}</td>
                      <td className="p-4 text-slate-400">
                        {u.partnerId ? (
                          <span className="uppercase text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                            {u.partnerId.replace('part-', '')}
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-1.5 py-0.5 rounded">
                            GDIC INTERNAL
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${
                          u.status === 'active' 
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' 
                            : 'bg-red-500/15 text-red-400 border border-red-500/10'
                        }`}>
                          {u.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="p-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                            title="Inspect Permissions"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          {canManageUsers && !isCurrentUser && (
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className={`p-0.5 transition-colors cursor-pointer ${
                                u.status === 'active' ? 'text-emerald-400 hover:text-emerald-300' : 'text-slate-500 hover:text-slate-400'
                              }`}
                              title={u.status === 'active' ? 'Deactivate user' : 'Activate user'}
                            >
                              {u.status === 'active' ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Permissions inspect checklist */}
        <div className="lg:col-span-1">
          {selectedUser ? (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-start gap-2.5">
                <FolderLock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Role Authorization Inspector</span>
                  <h3 className="text-xs font-bold text-slate-200 mt-0.5">{selectedUser.name}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Assigned Role: <span className="font-semibold text-emerald-400">{selectedUser.role}</span></p>
                </div>
              </div>

              {/* Displaying module-level visual checklist of permissions */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Module Level Grants Checklist</p>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 text-xs">
                  {[
                    { area: 'GDIC Dashboard', desc: 'Global aggregations' },
                    { area: 'Partner Dashboard', desc: 'Partner KPIs & funnels' },
                    { area: 'Claim Dashboard', desc: 'Case pipelines' },
                    { area: 'Finance Dashboard', desc: 'Ledgers & settlements' },
                    { area: 'Audit Dashboard', desc: 'Audit compliance' },
                    { area: 'User Management', desc: 'User directories CRUD' },
                    { area: 'Policy Management', desc: 'Underwriting configurations' },
                    { area: 'Journey Configuration', desc: 'Partner journey stages' },
                    { area: 'Settings', desc: 'System properties' }
                  ].map((module) => {
                    // Check if role has access
                    const permissions = {
                      'Super Admin': true,
                      'GDIC Business Admin': ['GDIC Dashboard', 'Partner Dashboard', 'Finance Dashboard', 'User Management', 'Policy Management', 'Journey Configuration'].includes(module.area),
                      'GDIC Digital Operations User': ['GDIC Dashboard', 'Partner Dashboard', 'Policy Management', 'Journey Configuration'].includes(module.area),
                      'GDIC Finance User': ['GDIC Dashboard', 'Partner Dashboard', 'Finance Dashboard', 'Policy Management'].includes(module.area),
                      'GDIC Claim Admin': ['Claim Dashboard', 'Policy Management', 'User Management'].includes(module.area),
                      'Claim Reviewer': ['Claim Dashboard', 'Policy Management'].includes(module.area),
                      'Claim Approver': ['Claim Dashboard', 'Policy Management'].includes(module.area),
                      'Partner Admin': ['Partner Dashboard', 'Claim Dashboard', 'User Management', 'Policy Management'].includes(module.area),
                      'Partner Analyst': ['Partner Dashboard', 'Policy Management'].includes(module.area),
                      'Partner Finance User': ['Partner Dashboard', 'Policy Management'].includes(module.area),
                      'Auditor': true,
                      'Read-only Viewer': ['GDIC Dashboard', 'Partner Dashboard', 'Policy Management', 'Settings'].includes(module.area)
                    };

                    const roleKey = selectedUser.role as keyof typeof permissions;
                    const hasModule = permissions[roleKey] || false;

                    return (
                      <div key={module.area} className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-200">{module.area}</p>
                          <p className="text-[9px] text-slate-500">{module.desc}</p>
                        </div>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          hasModule 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-slate-900 text-slate-600 border-slate-800'
                        }`}>
                          {hasModule && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-500 flex flex-col items-center justify-center min-h-[300px]">
              <ShieldCheck className="w-10 h-10 text-slate-700 mb-3" />
              <p className="text-xs font-semibold text-slate-400">Select a User Account</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                Click on any user in the directory grid on the left to load their active system permission configuration checklist.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create User Dialog Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f172a] border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-2">
              Create New System User Account
            </h3>
            
            <form onSubmit={handleCreateUserSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asif Chowdhury"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. asif@greendelta.com.bd"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400">Mobile Phone</label>
                <input
                  type="text"
                  placeholder="+88017XXXXXXXX"
                  value={newUserMobile}
                  onChange={(e) => setNewUserMobile(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">System Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="GDIC Business Admin">GDIC Business Admin</option>
                    <option value="GDIC Digital Operations User">GDIC Operations</option>
                    <option value="GDIC Finance User">GDIC Finance User</option>
                    <option value="GDIC Claim Admin">GDIC Claim Admin</option>
                    <option value="Claim Reviewer">Claim Reviewer</option>
                    <option value="Claim Approver">Claim Approver</option>
                    <option value="Partner Admin">Partner Admin</option>
                    <option value="Partner Analyst">Partner Analyst</option>
                    <option value="Partner Finance User">Partner Finance</option>
                    <option value="Auditor">Auditor</option>
                    <option value="Read-only Viewer">Read-only Viewer</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Underwriting"
                    value={newUserDept}
                    onChange={(e) => setNewUserDept(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {newUserRole.startsWith('Partner') && (
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-400">Partner Affiliation</label>
                  <select
                    value={newUserPartnerId}
                    onChange={(e) => setNewUserPartnerId(e.target.value)}
                    required
                    className="w-full h-9 px-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="">Select Partner Organization...</option>
                    {partners.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
