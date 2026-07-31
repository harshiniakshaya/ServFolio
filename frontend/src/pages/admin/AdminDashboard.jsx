import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import {
  ShieldCheck, FileText, Building2, UserPlus, CheckCircle2, XCircle,
  Eye, EyeOff, Trash2, Edit, Search, Lock, UserCheck, Power
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('applications'); // 'applications', 'admins', 'ngos'

  // NGO Applications state
  const [applications, setApplications] = useState([]);
  const [appLoading, setAppLoading] = useState(false);
  const [appPage, setAppPage] = useState(1);
  const [appPages, setAppPages] = useState(1);
  const [appStatusFilter, setAppStatusFilter] = useState('PENDING');

  // Admin Management state
  const [admins, setAdmins] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminPage, setAdminPage] = useState(1);
  const [adminPages, setAdminPages] = useState(1);
  const [adminSearch, setAdminSearch] = useState('');

  // NGO Management state
  const [ngos, setNgos] = useState([]);
  const [ngoLoading, setNgoLoading] = useState(false);
  const [ngoPage, setNgoPage] = useState(1);
  const [ngoPages, setNgoPages] = useState(1);
  const [ngoSearch, setNgoSearch] = useState('');

  // Modals & Details
  const [selectedApp, setSelectedApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminRole, setAdminRole] = useState('ADMIN');

  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null); // { type: 'admin'|'ngo', id: string }

  useEffect(() => {
    if (activeTab === 'applications') fetchApplications();
    if (activeTab === 'admins') fetchAdmins();
    if (activeTab === 'ngos') fetchNgos();
  }, [activeTab, appPage, appStatusFilter, adminPage, adminSearch, ngoPage, ngoSearch]);

  const fetchApplications = async () => {
    try {
      setAppLoading(true);
      const params = { page: appPage, size: 8, status: appStatusFilter || undefined };
      const res = await api.get('/ngos/applications', { params });
      setApplications(res.data.items || []);
      setAppPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch NGO applications');
    } finally {
      setAppLoading(false);
    }
  };

  const fetchAdmins = async () => {
    try {
      setAdminLoading(true);
      const params = { page: adminPage, size: 8, ...(adminSearch && { search: adminSearch }) };
      const res = await api.get('/admins', { params });
      setAdmins(res.data.items || []);
      setAdminPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch Admins list');
    } finally {
      setAdminLoading(false);
    }
  };

  const fetchNgos = async () => {
    try {
      setNgoLoading(true);
      const params = { page: ngoPage, size: 8, ...(ngoSearch && { search: ngoSearch }) };
      const res = await api.get('/ngos', { params });
      setNgos(res.data.items || []);
      setNgoPages(res.data.pages || 1);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch NGO directory');
    } finally {
      setNgoLoading(false);
    }
  };

  // Application Review Handlers
  const handleApproveApplication = async (appId) => {
    try {
      await api.post(`/ngos/applications/${appId}/review`, { status: 'VERIFIED' });
      toast.success('NGO Application APPROVED! Verified account provisioned.');
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.message || 'Failed to approve application');
    }
  };

  const handleRejectApplication = async () => {
    if (!selectedApp) return;
    try {
      await api.post(`/ngos/applications/${selectedApp.id}/review`, {
        status: 'REJECTED',
        rejection_reason: rejectReason || 'Does not meet verification criteria'
      });
      toast.success('NGO Application REJECTED');
      setIsRejectModalOpen(false);
      setSelectedApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(err.message || 'Failed to reject application');
    }
  };

  // Admin CRUD Handlers
  const handleOpenAdminModal = (adminObj = null) => {
    setEditingAdmin(adminObj);
    if (adminObj) {
      setAdminName(adminObj.name);
      setAdminEmail(adminObj.email);
      setAdminPassword('');
      setAdminRole(adminObj.role);
    } else {
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      setAdminRole('ADMIN');
    }
    setIsAdminModalOpen(true);
  };

  const handleSaveAdmin = async (e) => {
    e.preventDefault();
    try {
      if (editingAdmin) {
        await api.put(`/admins/${editingAdmin.id}`, { name: adminName, role: adminRole });
        toast.success('Admin updated successfully');
      } else {
        await api.post('/admins', { name: adminName, email: adminEmail, password: adminPassword, role: adminRole });
        toast.success('New Admin created successfully');
      }
      setIsAdminModalOpen(false);
      fetchAdmins();
    } catch (err) {
      toast.error(err.message || 'Failed to save admin');
    }
  };

  const handleToggleNgoStatus = async (ngoId, currentStatus) => {
    try {
      await api.patch(`/ngos/${ngoId}/status`, null, { params: { is_enabled: !currentStatus } });
      toast.success(`NGO ${!currentStatus ? 'ENABLED' : 'DISABLED'}`);
      fetchNgos();
    } catch (err) {
      toast.error(err.message || 'Failed to toggle NGO status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmTarget) return;
    try {
      if (deleteConfirmTarget.type === 'admin') {
        await api.delete(`/admins/${deleteConfirmTarget.id}`);
        toast.success('Admin deleted');
        fetchAdmins();
      } else if (deleteConfirmTarget.type === 'ngo') {
        await api.delete(`/ngos/${deleteConfirmTarget.id}`);
        toast.success('NGO deleted');
        fetchNgos();
      }
    } catch (err) {
      toast.error(err.message || 'Delete operation failed');
    } finally {
      setDeleteConfirmTarget(null);
    }
  };

  return (
    <div className="space-y-6 py-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-800 to-slate-900 p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-md mb-2">Admin Command Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Platform Administration</h1>
          <p className="text-xs text-emerald-200 mt-1">Logged in as: {user?.email}</p>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('applications')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition ${activeTab === 'applications' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <FileText className="w-4 h-4" /> NGO Applications
        </button>
        <button
          onClick={() => setActiveTab('admins')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition ${activeTab === 'admins' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <ShieldCheck className="w-4 h-4" /> Admin Management
        </button>
        <button
          onClick={() => setActiveTab('ngos')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition ${activeTab === 'ngos' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <Building2 className="w-4 h-4" /> NGO Directory Management
        </button>
      </div>

      {/* Tab 1: NGO Applications */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800">Submitted NGO Verification Requests</h2>
            <div className="flex gap-2">
              {['PENDING', 'VERIFIED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  onClick={() => { setAppStatusFilter(st); setAppPage(1); }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${appStatusFilter === st ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {appLoading ? (
            <LoadingSpinner label="Fetching applications..." />
          ) : applications.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-700">No {appStatusFilter} applications found</h3>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Org Name</th>
                    <th className="p-4">Reg Number</th>
                    <th className="p-4">Contact Person</th>
                    <th className="p-4">Email / Phone</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-bold text-slate-900">{app.org_name}</td>
                      <td className="p-4 font-mono text-[11px] text-slate-600">{app.reg_number}</td>
                      <td className="p-4">{app.contact_person}</td>
                      <td className="p-4">
                        <div>{app.email}</div>
                        <div className="text-[10px] text-slate-400">{app.phone}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${app.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : app.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                        >
                          View Details
                        </button>
                        {app.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleApproveApplication(app.id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => { setSelectedApp(app); setIsRejectModalOpen(true); }}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={appPage} pages={appPages} onPageChange={setAppPage} />
        </div>
      )}

      {/* Tab 2: Admin Management */}
      {activeTab === 'admins' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search admins..."
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              onClick={() => handleOpenAdminModal()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm transition"
            >
              <UserPlus className="w-4 h-4" /> Create New Admin
            </button>
          </div>

          {adminLoading ? (
            <LoadingSpinner label="Fetching admins..." />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Created Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {admins.map((adm) => (
                    <tr key={adm.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-bold text-slate-900">{adm.name}</td>
                      <td className="p-4">{adm.email}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {adm.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">{new Date(adm.created_at).toLocaleDateString()}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenAdminModal(adm)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmTarget({ type: 'admin', id: adm.id })}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={adminPage} pages={adminPages} onPageChange={setAdminPage} />
        </div>
      )}

      {/* Tab 3: NGO Management */}
      {activeTab === 'ngos' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search NGOs..."
                value={ngoSearch}
                onChange={(e) => setNgoSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {ngoLoading ? (
            <LoadingSpinner label="Fetching NGO directory..." />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Organization</th>
                    <th className="p-4">Reg Number</th>
                    <th className="p-4">Contact Person</th>
                    <th className="p-4">Email / Phone</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ngos.map((ngo) => (
                    <tr key={ngo.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-bold text-slate-900">{ngo.org_name}</td>
                      <td className="p-4 font-mono text-[11px] text-slate-600">{ngo.reg_number}</td>
                      <td className="p-4">{ngo.contact_person}</td>
                      <td className="p-4">
                        <div>{ngo.email}</div>
                        <div className="text-[10px] text-slate-400">{ngo.phone}</div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${ngo.is_enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                          {ngo.is_enabled ? 'Active / Enabled' : 'Disabled'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleToggleNgoStatus(ngo.id, ngo.is_enabled)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${ngo.is_enabled ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'}`}
                        >
                          {ngo.is_enabled ? 'Disable NGO' : 'Enable NGO'}
                        </button>
                        <button
                          onClick={() => setDeleteConfirmTarget({ type: 'ngo', id: ngo.id })}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={ngoPage} pages={ngoPages} onPageChange={setNgoPage} />
        </div>
      )}

      {/* View Details Modal for Application */}
      <Modal isOpen={!!selectedApp && !isRejectModalOpen} onClose={() => setSelectedApp(null)} title="NGO Application Details">
        {selectedApp && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block">Organization Name</span>
                <span className="font-bold text-slate-800 text-sm">{selectedApp.org_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Registration Number</span>
                <span className="font-mono font-bold text-slate-800">{selectedApp.reg_number}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Contact Person</span>
                <span className="font-semibold text-slate-700">{selectedApp.contact_person}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Email & Phone</span>
                <span className="font-semibold text-slate-700">{selectedApp.email} | {selectedApp.phone}</span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block mb-1">Physical Address</span>
              <p className="p-3 bg-white border border-slate-200 rounded-xl text-slate-700">{selectedApp.address}</p>
            </div>

            <div>
              <span className="text-slate-400 block mb-1">Mission Description</span>
              <p className="p-3 bg-white border border-slate-200 rounded-xl text-slate-700 leading-relaxed">{selectedApp.description}</p>
            </div>

            {selectedApp.status === 'PENDING' && (
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setIsRejectModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 transition"
                >
                  Reject Application
                </button>
                <button
                  onClick={() => handleApproveApplication(selectedApp.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
                >
                  Approve Application & Provision Account
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal isOpen={isRejectModalOpen} onClose={() => setIsRejectModalOpen(false)} title="Reject NGO Application">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">Please provide a reason for rejecting this NGO application:</p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Invalid registration documents provided"
            className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-rose-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setIsRejectModalOpen(false)} className="px-3 py-2 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg">Cancel</button>
            <button onClick={handleRejectApplication} className="px-4 py-2 text-xs font-bold bg-rose-600 text-white rounded-lg hover:bg-rose-700">Confirm Rejection</button>
          </div>
        </div>
      </Modal>

      {/* Admin Create / Edit Modal */}
      <Modal isOpen={isAdminModalOpen} onClose={() => setIsAdminModalOpen(false)} title={editingAdmin ? "Edit Admin User" : "Create New Admin"}>
        <form onSubmit={handleSaveAdmin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {!editingAdmin && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showAdminPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
            <select
              value={adminRole}
              onChange={(e) => setAdminRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-emerald-500 focus:outline-none"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition"
          >
            {editingAdmin ? "Update Admin" : "Create Admin Account"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirmTarget}
        onClose={() => setDeleteConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message="Are you sure you want to permanently delete this entity?"
      />
    </div>
  );
};
