'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Partner,
  Policy,
  Product,
  Customer,
  Purchase,
  Payment,
  Claim,
  AdminActivityLog,
  NotificationLog,
  IntegrationLog,
  initialUsers,
  initialPartners,
  initialPolicies,
  initialProducts,
  initialCustomers,
  initialPurchases,
  initialPayments,
  initialClaims,
  initialAuditLogs,
  initialNotifications,
  initialIntegrationLogs,
  ClaimNote,
  ClaimDocument
} from '../data/mockData';

// Maker Checker Request definition
export interface MakerCheckerRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  actionType: 'PolicyConfig' | 'PartnerConfig' | 'SystemSettings';
  targetId: string;
  targetName: string;
  description: string;
  previousValue: string;
  newValue: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  timestamp: string;
  reason?: string;
  approverId?: string;
  approverName?: string;
}

interface AppContextType {
  currentUser: User;
  users: User[];
  partners: Partner[];
  policies: Policy[];
  products: Product[];
  customers: Customer[];
  purchases: Purchase[];
  payments: Payment[];
  claims: Claim[];
  auditLogs: AdminActivityLog[];
  notifications: NotificationLog[];
  integrationLogs: IntegrationLog[];
  makerCheckerRequests: MakerCheckerRequest[];
  
  // Auth
  setCurrentUser: (user: User) => void;
  loginUser: (userId: string) => boolean;
  logoutUser: () => void;
  
  // Permissions Matrix API
  hasAccess: (module: string, action?: 'view' | 'create' | 'update' | 'delete' | 'export' | 'download') => boolean;
  getFilteredPurchases: () => Purchase[];
  getFilteredClaims: () => Claim[];
  getFilteredRevenue: () => number;
  
  // Actions
  updateClaimStatus: (claimId: string, newStatus: Claim['status'], reason?: string) => void;
  addClaimNote: (claimId: string, content: string, isCustomerVisible: boolean) => void;
  assignClaim: (claimId: string, userId: string | null) => void;
  updateClaimDocStatus: (claimId: string, docId: string, status: ClaimDocument['status']) => void;
  
  updateUser: (userId: string, updatedUser: Partial<User>) => void;
  createUser: (newUser: Omit<User, 'id' | 'lastLogin'>) => void;
  
  updatePartner: (partnerId: string, updatedFields: Partial<Partner>) => void;
  updatePolicy: (policyId: string, updatedFields: Partial<Policy>) => void;
  
  // Maker-Checker flow
  submitMakerCheckerRequest: (req: Omit<MakerCheckerRequest, 'id' | 'status' | 'timestamp' | 'requesterId' | 'requesterName'>) => void;
  approveMakerCheckerRequest: (reqId: string) => void;
  rejectMakerCheckerRequest: (reqId: string) => void;

  // Custom logging
  addAuditLog: (action: string, module: string, previousValue: string, newValue: string, details?: { affectedPartner?: string; affectedPolicy?: string; reason?: string }) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Define visual matrix explicitly in code matching Section 5.3
type PermissionSet = {
  [module: string]: {
    view: boolean;
    create: boolean;
    update: boolean;
    delete: boolean;
    export: boolean;
    download: boolean;
  };
};

const permissionMatrix: Record<string, PermissionSet> = {
  'Super Admin': {
    'GDIC Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Partner Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Claim Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Finance Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Audit Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'User Management': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Role Management': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Partner Management': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Policy Management': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Product Configuration': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Journey Configuration': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Payment Configuration': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Audit Logs': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Settings': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Integration Health': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Reports': { view: true, create: true, update: true, delete: true, export: true, download: true }
  },
  'GDIC Business Admin': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Audit Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: true, create: true, update: true, delete: false, export: true, download: true }, // Internal users
    'Role Management': { view: true, create: false, update: false, delete: false, export: false, download: false }, // Request only
    'Partner Management': { view: true, create: true, update: true, delete: false, export: true, download: true },
    'Policy Management': { view: true, create: true, update: true, delete: false, export: true, download: true },
    'Product Configuration': { view: true, create: true, update: true, delete: false, export: true, download: true },
    'Journey Configuration': { view: true, create: true, update: true, delete: false, export: true, download: true },
    'Payment Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: true, create: false, update: true, delete: false, export: false, download: false }, // limited
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: true, update: true, delete: false, export: true, download: true }
  },
  'GDIC Digital Operations User': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: true, delete: false, export: false, download: false }, // view / update
    'Policy Management': { view: true, create: false, update: true, delete: false, export: false, download: false }, // view / update
    'Product Configuration': { view: true, create: false, update: true, delete: false, export: false, download: false }, // limited
    'Journey Configuration': { view: true, create: false, update: true, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true } // limited export
  },
  'GDIC Finance User': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // settlement view
    'Finance Dashboard': { view: true, create: true, update: true, delete: false, export: true, download: true },
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false }, // payment view
    'Reports': { view: true, create: true, update: true, delete: false, export: true, download: true }
  },
  'GDIC Claim Admin': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Claim Dashboard': { view: true, create: true, update: true, delete: true, export: true, download: true },
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Audit Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'User Management': { view: true, create: true, update: true, delete: false, export: false, download: false }, // claim users
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false }, // claim integrations
    'Reports': { view: true, create: true, update: true, delete: false, export: true, download: true }
  },
  'Claim Reviewer': {
    'GDIC Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Claim Dashboard': { view: true, create: false, update: true, delete: false, export: false, download: false }, // view & update details
    'Finance Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true } // limited
  },
  'Claim Approver': {
    'GDIC Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Claim Dashboard': { view: true, create: false, update: true, delete: false, export: false, download: false }, // approve/reject
    'Finance Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true } // limited
  },
  'Partner Admin': {
    'GDIC Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true }, // own partner
    'Claim Dashboard': { view: true, create: true, update: false, delete: false, export: false, download: false }, // own partner create/view claims
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // own partner finance
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: true, create: true, update: true, delete: true, export: false, download: false }, // own partner users
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false }, // view own profile
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false }, // view assigned policies
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true } // own partner reports
  },
  'Partner Analyst': {
    'GDIC Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true }
  },
  'Partner Finance User': {
    'GDIC Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // own partner finance
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true }
  },
  'Auditor': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Audit Dashboard': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: true, create: false, update: false, delete: false, export: true, download: true },
    'Settings': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: true, create: false, update: false, delete: false, export: true, download: true }
  },
  'Read-only Viewer': {
    'GDIC Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Partner Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false }, // limited
    'Claim Dashboard': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Finance Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Audit Dashboard': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'User Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Role Management': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Partner Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Policy Management': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Product Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Journey Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Payment Configuration': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Audit Logs': { view: false, create: false, update: false, delete: false, export: false, download: false },
    'Settings': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Integration Health': { view: true, create: false, update: false, delete: false, export: false, download: false },
    'Reports': { view: false, create: false, update: false, delete: false, export: false, download: false }
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState<User>(initialUsers[0]);
  const [users, setUsers] = useState<User[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminActivityLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [integrationLogs, setIntegrationLogs] = useState<IntegrationLog[]>([]);
  const [makerCheckerRequests, setMakerCheckerRequests] = useState<MakerCheckerRequest[]>([]);

  // Load from LocalStorage or Fallback
  useEffect(() => {
    const localGet = <T,>(key: string, fallback: T): T => {
      if (typeof window === 'undefined') return fallback;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    };

    setUsers(localGet('gdic_users', initialUsers));
    setPartners(localGet('gdic_partners', initialPartners));
    setPolicies(localGet('gdic_policies', initialPolicies));
    setProducts(localGet('gdic_products', initialProducts));
    setCustomers(localGet('gdic_customers', initialCustomers));
    setPurchases(localGet('gdic_purchases', initialPurchases));
    setPayments(localGet('gdic_payments', initialPayments));
    setClaims(localGet('gdic_claims', initialClaims));
    setAuditLogs(localGet('gdic_audit_logs', initialAuditLogs));
    setNotifications(localGet('gdic_notifications', initialNotifications));
    setIntegrationLogs(localGet('gdic_integration_logs', initialIntegrationLogs));
    setMakerCheckerRequests(localGet('gdic_maker_checker', []));

    const loggedIn = localStorage.getItem('gdic_current_user');
    if (loggedIn) {
      setCurrentUserState(JSON.parse(loggedIn));
    }
  }, []);

  // Save changes helper
  const syncStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const addAuditLog = (
    action: string,
    module: string,
    previousValue: string,
    newValue: string,
    details?: { affectedPartner?: string; affectedPolicy?: string; reason?: string }
  ) => {
    const newLog: AdminActivityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      module,
      previousValue,
      newValue,
      timestamp: new Date().toISOString(),
      ipAddress: '103.25.244.' + Math.floor(Math.random() * 254 + 1),
      deviceBrowser: 'Chrome 125 / MacOS (Antigravity Simulator)',
      status: 'Success',
      ...details
    };

    setAuditLogs((prev) => {
      const updated = [newLog, ...prev];
      syncStorage('gdic_audit_logs', updated);
      return updated;
    });
  };

  const triggerNotification = (
    recipientType: NotificationLog['recipientType'],
    recipient: string,
    channel: NotificationLog['channel'],
    event: string
  ) => {
    const newNtf: NotificationLog = {
      id: `ntf-${Date.now()}`,
      recipientType,
      recipient,
      channel,
      event,
      status: 'Sent',
      sentTime: new Date().toISOString()
    };
    setNotifications((prev) => {
      const updated = [newNtf, ...prev];
      syncStorage('gdic_notifications', updated);
      return updated;
    });
  };

  // Auth Functions
  const setCurrentUser = (user: User) => {
    setCurrentUserState(user);
    localStorage.setItem('gdic_current_user', JSON.stringify(user));
  };

  const loginUser = (userId: string): boolean => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      addAuditLog('User Login', 'Authentication', '', `Logged in as ${found.name} (${found.role})`);
      return true;
    }
    return false;
  };

  const logoutUser = () => {
    addAuditLog('User Logout', 'Authentication', `User ${currentUser.name} logged out`, '');
    const fallback = users.find(u => u.role === 'Super Admin') || initialUsers[0];
    setCurrentUser(fallback);
  };

  // Permissions Matrix check
  const hasAccess = (
    module: string,
    action: 'view' | 'create' | 'update' | 'delete' | 'export' | 'download' = 'view'
  ): boolean => {
    const rolePermissions = permissionMatrix[currentUser.role];
    if (!rolePermissions) return false;
    
    const modulePerms = rolePermissions[module];
    if (!modulePerms) return false;

    return modulePerms[action];
  };

  // RBAC Filtering Methods
  const getFilteredPurchases = (): Purchase[] => {
    if (currentUser.role.startsWith('Partner ')) {
      // Partner users can ONLY see their own partner data
      return purchases.filter((p) => p.partnerId === currentUser.partnerId);
    }
    return purchases;
  };

  const getFilteredClaims = (): Claim[] => {
    if (currentUser.role.startsWith('Partner ')) {
      return claims.filter((c) => c.partnerId === currentUser.partnerId);
    }
    return claims;
  };

  const getFilteredRevenue = (): number => {
    const list = getFilteredPurchases().filter((p) => p.paymentStatus === 'Success');
    return list.reduce((sum, p) => sum + p.premiumAmount, 0);
  };

  // Operations: Claim Operations
  const updateClaimStatus = (claimId: string, newStatus: Claim['status'], reason?: string) => {
    setClaims((prev) => {
      const updated = prev.map((c) => {
        if (c.id === claimId) {
          const oldStatus = c.status;
          
          // Audit Log
          addAuditLog('Claim Status Change', 'Claim Management', oldStatus, newStatus, {
            affectedPartner: c.partnerId,
            affectedPolicy: c.policyId,
            reason: reason || `Status updated from ${oldStatus} to ${newStatus}`
          });

          // Trigger Customer and Partner notifications
          const customer = customers.find(cust => cust.id === c.customerId);
          const partner = partners.find(p => p.id === c.partnerId);

          if (customer) {
            triggerNotification('Customer', customer.email, 'Email', `Claim Status: ${newStatus}`);
            triggerNotification('Customer', customer.mobile, 'SMS', `Your GDIC Claim status updated to ${newStatus}`);
          }
          if (partner) {
            triggerNotification('Partner', partner.name, 'Portal', `Claim ${c.claimNumber} updated to ${newStatus}`);
          }

          let settlementDate = c.settlementDate;
          if (newStatus === 'Settled') {
            settlementDate = new Date().toISOString();
          }

          return {
            ...c,
            status: newStatus,
            settlementDate,
            rejectionReason: newStatus === 'Rejected' ? reason : c.rejectionReason
          };
        }
        return c;
      });
      syncStorage('gdic_claims', updated);
      return updated;
    });
  };

  const addClaimNote = (claimId: string, content: string, isCustomerVisible: boolean) => {
    const newNote: ClaimNote = {
      id: `note-${Date.now()}`,
      author: currentUser.name,
      role: currentUser.role,
      content,
      timestamp: new Date().toISOString(),
      isCustomerVisible
    };

    setClaims((prev) => {
      const updated = prev.map((c) => {
        if (c.id === claimId) {
          const notes = [...c.notes, newNote];
          
          addAuditLog('Claim Note Creation', 'Claim Management', '', `Added ${isCustomerVisible ? 'customer-visible' : 'internal'} note to ${c.claimNumber}`, {
            affectedPartner: c.partnerId,
            affectedPolicy: c.policyId
          });

          if (isCustomerVisible) {
            const customer = customers.find(cust => cust.id === c.customerId);
            if (customer) {
              triggerNotification('Customer', customer.email, 'Email', `New visible comment added to claim ${c.claimNumber}`);
            }
          }

          return { ...c, notes };
        }
        return c;
      });
      syncStorage('gdic_claims', updated);
      return updated;
    });
  };

  const assignClaim = (claimId: string, reviewerId: string | null) => {
    setClaims((prev) => {
      const updated = prev.map((c) => {
        if (c.id === claimId) {
          const assignedUser = users.find(u => u.id === reviewerId);
          const reviewerName = assignedUser ? assignedUser.name : 'Unassigned';
          
          addAuditLog('Claim Assignment', 'Claim Management', c.assignedTo || 'None', reviewerName, {
            affectedPartner: c.partnerId,
            affectedPolicy: c.policyId
          });

          if (assignedUser) {
            triggerNotification('Claim Settlement', assignedUser.name, 'Portal', `Claim ${c.claimNumber} assigned to you`);
          }

          return { ...c, assignedTo: reviewerId };
        }
        return c;
      });
      syncStorage('gdic_claims', updated);
      return updated;
    });
  };

  const updateClaimDocStatus = (claimId: string, docId: string, status: ClaimDocument['status']) => {
    setClaims((prev) => {
      const updated = prev.map((c) => {
        if (c.id === claimId) {
          const documents = c.documents.map((doc) => {
            if (doc.id === docId) {
              addAuditLog('Claim Document Review', 'Claim Management', doc.status, status, {
                affectedPartner: c.partnerId,
                affectedPolicy: c.policyId,
                reason: `Document '${doc.name}' reviewed`
              });
              return { ...doc, status };
            }
            return doc;
          });
          return { ...c, documents };
        }
        return c;
      });
      syncStorage('gdic_claims', updated);
      return updated;
    });
  };

  // User Management CRUD
  const updateUser = (userId: string, updatedFields: Partial<User>) => {
    setUsers((prev) => {
      const updated = prev.map((u) => {
        if (u.id === userId) {
          addAuditLog('User Update', 'User Management', `${u.name} status=${u.status}`, `${u.name} status=${updatedFields.status || u.status}`, {
            reason: `Admin edited fields: ${Object.keys(updatedFields).join(', ')}`
          });
          return { ...u, ...updatedFields };
        }
        return u;
      });
      syncStorage('gdic_users', updated);
      return updated;
    });
  };

  const createUser = (newUser: Omit<User, 'id' | 'lastLogin'>) => {
    const u: User = {
      ...newUser,
      id: `usr-${Date.now()}`,
      lastLogin: 'Never'
    };
    setUsers((prev) => {
      const updated = [...prev, u];
      addAuditLog('User Creation', 'User Management', '', `Created user ${u.name} (${u.role})`);
      syncStorage('gdic_users', updated);
      return updated;
    });
  };

  // Configuration Updates
  const updatePartner = (partnerId: string, updatedFields: Partial<Partner>) => {
    setPartners((prev) => {
      const updated = prev.map((p) => {
        if (p.id === partnerId) {
          addAuditLog('Partner Update', 'Partner Management', p.status, updatedFields.status || p.status, {
            affectedPartner: partnerId,
            reason: 'Partner configuration modification'
          });
          return { ...p, ...updatedFields };
        }
        return p;
      });
      syncStorage('gdic_partners', updated);
      return updated;
    });
  };

  const updatePolicy = (policyId: string, updatedFields: Partial<Policy>) => {
    setPolicies((prev) => {
      const updated = prev.map((p) => {
        if (p.id === policyId) {
          addAuditLog('Policy Configuration Change', 'Policy Management', p.status, updatedFields.status || p.status, {
            affectedPolicy: policyId,
            reason: 'Policy underwriting or rules modification'
          });
          return { ...p, ...updatedFields };
        }
        return p;
      });
      syncStorage('gdic_policies', updated);
      return updated;
    });
  };

  // Maker-Checker Approvals (Maker is requester, Checker is approver)
  const submitMakerCheckerRequest = (req: Omit<MakerCheckerRequest, 'id' | 'status' | 'timestamp' | 'requesterId' | 'requesterName'>) => {
    const newReq: MakerCheckerRequest = {
      ...req,
      id: `mcr-${Date.now()}`,
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      status: 'Pending',
      timestamp: new Date().toISOString()
    };

    setMakerCheckerRequests((prev) => {
      const updated = [newReq, ...prev];
      addAuditLog('Maker-Checker Request Submission', 'Settings', 'None', `Requested ${req.actionType} update for ${req.targetName}`);
      syncStorage('gdic_maker_checker', updated);
      return updated;
    });
  };

  const approveMakerCheckerRequest = (reqId: string) => {
    setMakerCheckerRequests((prev) => {
      const updated = prev.map((req) => {
        if (req.id === reqId && req.status === 'Pending') {
          // Execute changes based on type
          if (req.actionType === 'PolicyConfig') {
            const val = JSON.parse(req.newValue);
            updatePolicy(req.targetId, val);
          } else if (req.actionType === 'PartnerConfig') {
            const val = JSON.parse(req.newValue);
            updatePartner(req.targetId, val);
          }

          addAuditLog('Maker-Checker Approval', 'Settings', 'Pending', `Approved request ${reqId} by ${currentUser.name}`, {
            reason: req.description
          });

          return {
            ...req,
            status: 'Approved' as const,
            approverId: currentUser.id,
            approverName: currentUser.name
          };
        }
        return req;
      });
      syncStorage('gdic_maker_checker', updated);
      return updated;
    });
  };

  const rejectMakerCheckerRequest = (reqId: string) => {
    setMakerCheckerRequests((prev) => {
      const updated = prev.map((req) => {
        if (req.id === reqId && req.status === 'Pending') {
          addAuditLog('Maker-Checker Rejection', 'Settings', 'Pending', `Rejected request ${reqId} by ${currentUser.name}`);
          return {
            ...req,
            status: 'Rejected' as const,
            approverId: currentUser.id,
            approverName: currentUser.name
          };
        }
        return req;
      });
      syncStorage('gdic_maker_checker', updated);
      return updated;
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        partners,
        policies,
        products,
        customers,
        purchases,
        payments,
        claims,
        auditLogs,
        notifications,
        integrationLogs,
        makerCheckerRequests,
        setCurrentUser,
        loginUser,
        logoutUser,
        hasAccess,
        getFilteredPurchases,
        getFilteredClaims,
        getFilteredRevenue,
        updateClaimStatus,
        addClaimNote,
        assignClaim,
        updateClaimDocStatus,
        updateUser,
        createUser,
        updatePartner,
        updatePolicy,
        submitMakerCheckerRequest,
        approveMakerCheckerRequest,
        rejectMakerCheckerRequest,
        addAuditLog
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
