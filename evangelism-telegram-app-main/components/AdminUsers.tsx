import { useState, useEffect } from 'react';
import { Search, UserPlus, Mail, MoreVertical, Copy, Check, Shield, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { UserEditor } from './UserEditor';
import { User } from '../types';

export function AdminUsers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatedCode, setGeneratedCode] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [stats, setStats] = useState({
    activeUsers: 0,
    pendingInvites: 0,
    avgCompletion: 0,
  });

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to promote this user to admin?')) {
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`/admin/users/${userId}/promote`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          toast.success('User promoted to admin');
          fetchUsers();
        }
      } catch (error) {
        console.error('Failed to promote user:', error);
        toast.error('Failed to promote user');
      }
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`/admin/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          toast.success('User deleted');
          fetchUsers();
        }
      } catch (error) {
        console.error('Failed to delete user:', error);
        toast.error('Failed to delete user');
      }
    }
  };

  const handleSaveUser = async (user: User) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/admin/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(user)
      });

      if (response.ok) {
        toast.success('User updated');
        fetchUsers();
        setEditingUser(null);
      }
    } catch (error) {
      console.error('Failed to update user:', error);
      toast.error('Failed to update user');
    }
  };

  const generateInviteCode = async () => {
    console.log('Generate invite button clicked');
    try {
      const token = localStorage.getItem('auth_token');
      console.log('Token:', token ? 'exists' : 'missing');
      const response = await fetch('/admin/generate-invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: 'user',
          maxUses: 10,
          expiresIn: 30
        })
      });
      
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Generated code:', data.code);
        setGeneratedCode(data.code);
        setShowInviteModal(true);
      }
    } catch (error) {
      console.error('Failed to generate invite code:', error);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-gray-900">Users</h1>
          <p className="text-gray-600 text-sm mt-1">Manage team members and invites</p>
        </div>
        <button
          onClick={generateInviteCode}
          className="flex items-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          Generate Invite Code
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6">
          <p className="text-gray-600 text-sm">Active Users</p>
          <p className="text-3xl text-gray-900 mt-2">{stats.activeUsers}</p>
        </div>
        <div className="bg-white rounded-xl p-6">
          <p className="text-gray-600 text-sm">Pending Invites</p>
          <p className="text-3xl text-gray-900 mt-2">{stats.pendingInvites}</p>
        </div>
        <div className="bg-white rounded-xl p-6">
          <p className="text-gray-600 text-sm">Avg. Completion</p>
          <p className="text-3xl text-gray-900 mt-2">{Math.round(stats.avgCompletion * 100)}%</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search users..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
        />
      </div>

      {/* Users List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Mobile View */}
        <div className="lg:hidden divide-y divide-gray-100">
          {filteredUsers.map(user => (
            <div key={user.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                  <p className="text-xs text-gray-500 mt-1">{user.language}</p>
                </div>
                <button 
                  type="button"
                  title="More options"
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">Progress</p>
                  <p className="text-gray-900">{Object.keys(user.progress || {}).length > 0 ? Math.round(Object.values(user.progress).reduce((a, b) => a + b, 0) / Object.values(user.progress).length) : 0}%</p>
                </div>
                <div>
                  <p className="text-gray-500">Completed</p>
                  <p className="text-gray-900">{Object.keys(user.progress || {}).filter(topicId => user.progress[topicId] === 100).length}/{user.assignedTopics?.length || 0}</p>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full"
                  style={{ width: `${Object.keys(user.progress || {}).length > 0 ? Math.round(Object.values(user.progress).reduce((a, b) => a + b, 0) / Object.values(user.progress).length) : 0}%` }}
                />
              </div>

              <p className="text-xs text-gray-500">Last active: Recently</p>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Language</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Topics</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Last Active</th>
                <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {user.language}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-[120px] bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full"
                          style={{ width: `${Object.keys(user.progress || {}).length > 0 ? Math.round(Object.values(user.progress).reduce((a, b) => a + b, 0) / Object.values(user.progress).length) : 0}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-700">{Object.keys(user.progress || {}).length > 0 ? Math.round(Object.values(user.progress).reduce((a, b) => a + b, 0) / Object.values(user.progress).length) : 0}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {Object.keys(user.progress || {}).filter(topicId => user.progress[topicId] === 100).length} / {user.assignedTopics?.length || 0}
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">
                    Recently
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePromoteUser(user.id)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Promote to Admin"
                      >
                        <Shield className="w-4 h-4" />
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button 
                            type="button"
                            title="More actions"
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleEditUser(user)}>Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteUser(user.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simple Invite Code Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Invite Code Generated</h3>
            <div className="bg-gray-100 p-4 rounded-lg mb-4">
              <p className="text-center font-mono text-lg">{generatedCode}</p>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Share this code with new users. It expires in 30 days and can be used 10 times.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => navigator.clipboard.writeText(generatedCode)}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
              >
                Copy Code
              </button>
              <button
                onClick={() => setShowInviteModal(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <UserEditor
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSave={handleSaveUser}
      />
    </div>
  );
}