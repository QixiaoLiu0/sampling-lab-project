import { useState } from 'react';
import { X, Settings as SettingsIcon, Building2, Users, UserPlus, Shield, Trash2, TestTube } from 'lucide-react';
import type { UserRole } from '../contexts/UserContext';
import { useUser } from '../contexts/UserContext';
import ManageTestTypesModal from './ManageTestTypesModal';

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  onAddUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateUserRole?: (userId: string, newRole: UserRole) => void;
  isSuperAdmin: boolean;
}

export default function SettingsModal({
  isOpen,
  onClose,
  users,
  onAddUser,
  onDeleteUser,
  onUpdateUserRole,
  isSuperAdmin
}: SettingsModalProps) {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'general' | 'users' | 'testTypes'>('general');
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [showTestTypesModal, setShowTestTypesModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'staff' as UserRole,
    password: ''
  });

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState({
    labName: 'Water Testing Lab',
    email: 'contact@waterlab.com',
    phone: '+1 (555) 123-4567',
    address: '123 Laboratory Street, Science City, SC 12345',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    autoBackup: true,
    emailNotifications: true
  });

  if (!isOpen) return null;

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddUser({
      name: formData.name,
      email: formData.email,
      role: formData.role
    });
    setFormData({ name: '', email: '', role: 'staff', password: '' });
    setIsAddingUser(false);
  };

  const handleGeneralSettingsSave = () => {
    // In a real app, this would save to backend
    alert('Settings saved successfully!');
  };

  const getRoleInfo = (role: UserRole) => {
    switch (role) {
      case 'staff':
        return { label: 'Staff', color: 'bg-green-100 text-green-700', icon: Users };
      case 'admin':
        return { label: 'Admin', color: 'bg-blue-100 text-blue-700', icon: Shield };
      case 'superadmin':
        return { label: 'Super Admin', color: 'bg-purple-100 text-purple-700', icon: Shield };
      default:
        return { label: 'Staff', color: 'bg-gray-100 text-gray-700', icon: Users };
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border-2 border-slate-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-300 bg-[#262835]">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <SettingsIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Settings</h2>
              <p className="text-base text-slate-300">Manage system configuration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-600 rounded-lg transition"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-300 px-6 bg-white">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
                activeTab === 'general'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              General
            </button>
            {isSuperAdmin && (
              <>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
                    activeTab === 'users'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  User Management
                </button>
                <button
                  onClick={() => setActiveTab('testTypes')}
                  className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 transition ${
                    activeTab === 'testTypes'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <TestTube className="w-4 h-4" />
                  Test Types
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#e1e4eb]">
          {/* General Settings Tab */}
          {activeTab === 'general' && (
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-slate-900 mb-4 text-lg">Laboratory Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Laboratory Name
                    </label>
                    <input
                      type="text"
                      value={generalSettings.labName}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, labName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={generalSettings.email}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={generalSettings.phone}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Timezone
                    </label>
                    <select
                      value={generalSettings.timezone}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, timezone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="America/New_York">Eastern Time (ET)</option>
                      <option value="America/Chicago">Central Time (CT)</option>
                      <option value="America/Denver">Mountain Time (MT)</option>
                      <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Address
                    </label>
                    <textarea
                      value={generalSettings.address}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-300 pt-3">
                <h3 className="font-semibold text-slate-900 mb-4 text-lg">System Preferences</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base font-medium text-slate-700 mb-2">
                      Date Format
                    </label>
                    <select
                      value={generalSettings.dateFormat}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, dateFormat: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-300 pt-3">
                <h3 className="font-semibold text-slate-900 mb-4 text-lg">Notifications</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={generalSettings.autoBackup}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, autoBackup: e.target.checked })}
                      className="w-5 h-5 text-blue-600 border-gray-500 rounded focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div>
                      <p className="font-medium text-slate-900">Automatic Backup</p>
                      <p className="text-base text-gray-400">Daily automatic backup of all data</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={generalSettings.emailNotifications}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, emailNotifications: e.target.checked })}
                      className="w-5 h-5 text-blue-600 border-gray-500 rounded focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div>
                      <p className="font-medium text-slate-900">Email Notifications</p>
                      <p className="text-base text-gray-400">Receive email alerts for important events</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleGeneralSettingsSave}
                  className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* User Management Tab */}
          {activeTab === 'users' && isSuperAdmin && (
            <div>
              {/* Add User Button */}
              {!isAddingUser && (
                <button
                  onClick={() => setIsAddingUser(true)}
                  className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-500 rounded-xl hover:border-blue-400 hover:bg-blue-500/10 transition mb-3"
                >
                  <UserPlus className="w-5 h-5 text-blue-400" />
                  <span className="font-medium text-blue-400">Add New User</span>
                </button>
              )}

              {/* Add User Form */}
              {isAddingUser && (
                <div className="bg-[#C0D0DF] rounded-xl p-6 mb-3 border border-slate-300">
                  <h3 className="font-semibold text-slate-900 mb-4">Create New User</h3>
                  <form onSubmit={handleUserSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-base font-medium text-slate-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          placeholder="John Doe"
                          className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-base font-medium text-slate-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          placeholder="john@lab.com"
                          className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-base font-medium text-slate-700 mb-2">
                          Role
                        </label>
                        <select
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                          className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        >
                          <option value="staff">Staff</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-base font-medium text-slate-700 mb-2">
                          Initial Password
                        </label>
                        <input
                          type="password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          required
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none placeholder-gray-500"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        className="flex-1 bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 transition shadow-lg"
                      >
                        Create User
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingUser(false);
                          setFormData({ name: '', email: '', role: 'staff', password: '' });
                        }}
                        className="flex-1 bg-white text-slate-900 font-medium py-2.5 rounded-lg border border-slate-300 hover:bg-slate-100 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Users List */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-4">
                  Existing Users ({users.length})
                </h3>
                <div className="space-y-3">
                  {users.map((user) => {
                    const roleInfo = getRoleInfo(user.role);
                    const RoleIcon = roleInfo.icon;
                    return (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 bg-[#C0D0DF] border border-slate-300 rounded-xl hover:bg-slate-300 transition"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`${roleInfo.color} p-3 rounded-lg`}>
                            <RoleIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{user.name}</p>
                            <p className="text-base text-gray-400">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {user.id !== 'user-1' && onUpdateUserRole ? (
                            <select
                              value={user.role}
                              onChange={(e) => onUpdateUserRole(user.id, e.target.value as UserRole)}
                              className={`px-3 py-1 rounded-full text-sm font-medium ${roleInfo.color} border-2 border-transparent hover:border-gray-400 transition cursor-pointer outline-none`}
                              title="Change user role"
                            >
                              <option value="staff">Staff</option>
                              <option value="admin">Admin</option>
                              <option value="superadmin">Super Admin</option>
                            </select>
                          ) : (
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleInfo.color}`}>
                              {roleInfo.label}
                            </span>
                          )}
                          {user.id !== 'user-1' && (
                            <button
                              onClick={() => onDeleteUser(user.id)}
                              className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Test Types Management Tab */}
          {activeTab === 'testTypes' && isSuperAdmin && (
            <div className="flex items-center justify-center p-6">
              <button
                onClick={() => setShowTestTypesModal(true)}
                className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition shadow-lg"
              >
                <TestTube className="w-6 h-6" />
                Manage Test Types
              </button>
            </div>
          )}

          {/* Test Types Modal */}
          {showTestTypesModal && (
            <ManageTestTypesModal
              isOpen={showTestTypesModal}
              onClose={() => setShowTestTypesModal(false)}
              canEdit={isSuperAdmin}
              userRole={user?.role || 'staff'}
              userName={user?.name || 'Unknown'}
            />
          )}
        </div>
      </div>
    </div>
  );
}