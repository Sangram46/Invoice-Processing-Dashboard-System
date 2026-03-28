import { useState, useEffect, useCallback } from 'react';
import userService from '../services/userService';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import Pagination from '../components/Common/Pagination';
import ConfirmModal from '../components/Common/ConfirmModal';
import { Shield, ShieldOff, Trash2, Search, Users } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [confirmModal, setConfirmModal] = useState({ isOpen: false });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await userService.getAll(params);
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleToggle = (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const userName = users.find((u) => u._id === userId)?.name || 'this user';
    setConfirmModal({
      isOpen: true,
      title: `Change Role to ${newRole.charAt(0).toUpperCase() + newRole.slice(1)}?`,
      message: `"${userName}" will ${newRole === 'admin' ? 'gain full admin privileges including managing users and all invoices.' : 'lose admin privileges and only see their own invoices.'}`,
      confirmText: newRole === 'admin' ? 'Promote to Admin' : 'Demote to User',
      variant: 'warning',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await userService.updateRole(userId, newRole);
          toast.success('Role updated');
          fetchUsers();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to update role');
        } finally {
          setActionLoading(false);
          setConfirmModal({ isOpen: false });
        }
      },
    });
  };

  const handleDelete = (userId) => {
    const userName = users.find((u) => u._id === userId)?.name || 'this user';
    setConfirmModal({
      isOpen: true,
      title: 'Delete User Permanently?',
      message: `This will permanently delete "${userName}" and all their invoices. This action cannot be undone.`,
      confirmText: 'Delete User',
      variant: 'danger',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await userService.delete(userId);
          toast.success('User deleted');
          fetchUsers();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to delete user');
        } finally {
          setActionLoading(false);
          setConfirmModal({ isOpen: false });
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-500 mt-1">Manage user accounts and roles</p>
      </div>

      <div className="card p-4 lg:p-6">
        <div className="relative max-w-sm mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10"
          />
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No users found</p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Invoices</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-primary-700">{u.name?.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{u.name}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">{u.invoiceCount}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{formatDate(u.createdAt)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleRoleToggle(u._id, u.role)}
                            className="p-2 rounded-lg hover:bg-purple-50 transition-colors group"
                            title={u.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          >
                            {u.role === 'admin' ? (
                              <ShieldOff className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
                            ) : (
                              <Shield className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(u._id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden space-y-3">
              {users.map((u) => (
                <div key={u._id} className="p-4 border border-gray-200 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-primary-700">{u.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{u.invoiceCount} invoices</span>
                    <span>Joined {formatDate(u.createdAt)}</span>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                    <button onClick={() => handleRoleToggle(u._id, u.role)} className="btn-secondary flex-1 text-xs py-1.5">
                      {u.role === 'admin' ? 'Demote' : 'Promote'}
                    </button>
                    <button onClick={() => handleDelete(u._id)} className="btn-danger text-xs py-1.5 px-3">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        variant={confirmModal.variant}
        loading={actionLoading}
      />
    </div>
  );
}
