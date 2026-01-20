import { useState } from 'react';
import { LogOut, Download, Bell, Globe, Shield, UserIcon, Key, Database } from 'lucide-react';
import { User } from '../types';
import { toast } from 'sonner';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Button } from './ui/button';

interface AdminSettingsProps {
  user: User;
  onLogout: () => void;
}

export function AdminSettings({ user, onLogout }: AdminSettingsProps) {
  const [notificationPreferences, setNotificationPreferences] = useState({
    email: true,
    push: false,
  });
  const [language, setLanguage] = useState('en');
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handlePreferenceChange = async (key: 'email' | 'push', value: boolean) => {
    const newPreferences = { ...notificationPreferences, [key]: value };
    setNotificationPreferences(newPreferences);

    try {
      const token = localStorage.getItem('auth_token');
      await fetch('/admin/preferences/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ preferences: newPreferences }),
      });
      toast.success('Notification preferences updated!');
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
      toast.error('Could not update notification preferences.');
    }
  };

  const handleLanguageChange = async (value: string) => {
    setLanguage(value);
    try {
      const token = localStorage.getItem('auth_token');
      await fetch('/admin/preferences/language', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ language: value }),
      });
      toast.success('Language preferences updated!');
    } catch (error) {
      console.error('Failed to update language preferences:', error);
      toast.error('Could not update language preferences.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to change password');
      }

      toast.success('Password changed successfully!');
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Failed to change password:', error);
      toast.error('Could not change password.');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account and system preferences</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
              <p className="text-gray-600 text-sm">Your account details and role</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">Full Name</label>
              <p className="text-lg font-semibold text-gray-900 mt-1">{user.name}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">Email</label>
              <p className="text-lg font-semibold text-gray-900 mt-1">{user.email || 'admin@example.com'}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-100">
              <label className="text-sm font-medium text-gray-500 uppercase tracking-wide">Role</label>
              <div className="flex items-center gap-2 mt-1">
                <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">Administrator</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
              <p className="text-gray-600 text-sm">Control how you receive updates</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Email Notifications</h3>
                <p className="text-sm text-gray-600">Get notified about new messages and user activity</p>
              </div>
              <Switch
                checked={notificationPreferences.email}
                onCheckedChange={(checked) => handlePreferenceChange('email', checked)}
                aria-label="Toggle email notifications"
              />
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Push Notifications</h3>
                <p className="text-sm text-gray-600">Receive push notifications on your devices</p>
              </div>
              <Switch
                checked={notificationPreferences.push}
                onCheckedChange={(checked) => handlePreferenceChange('push', checked)}
                aria-label="Toggle push notifications"
              />
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className="bg-gradient-to-r from-purple-50 to-violet-50 rounded-2xl p-6 border border-purple-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Language & Region</h2>
              <p className="text-gray-600 text-sm">Set your preferred language</p>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-3">Default Language</label>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇺🇸 English</SelectItem>
                <SelectItem value="am">🇪🇹 Amharic (አማርኛ)</SelectItem>
                <SelectItem value="om">🇪🇹 Afaan Oromo</SelectItem>
                <SelectItem value="ti">🇪🇹 Tigrigna (ትግርኛ)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Security */}
        <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl p-6 border border-red-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Security</h2>
              <p className="text-gray-600 text-sm">Manage your password and security settings</p>
            </div>
          </div>
          
          <form onSubmit={handleChangePassword} className="bg-white rounded-xl p-4 border border-gray-100 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Key className="w-4 h-4 inline mr-1" />
                Current Password
              </label>
              <Input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                placeholder="Enter current password"
                className="w-full"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                <Input
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                <Input
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            <Button type="submit" className="bg-red-500 hover:bg-red-600">
              <Key className="w-4 h-4 mr-2" />
              Update Password
            </Button>
          </form>
        </div>

        {/* Data Management */}
        <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl p-6 border border-gray-200">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-gray-600 rounded-xl flex items-center justify-center">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Data Management</h2>
              <p className="text-gray-600 text-sm">Export and backup your data</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <Button
              type="button"
              onClick={() => window.location.href = '/admin/export/topics'}
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border-gray-200 hover:bg-gray-50"
            >
              <Download className="w-6 h-6 text-gray-600" />
              <div className="text-center">
                <div className="font-medium">Export Topics</div>
                <div className="text-sm text-gray-500">Download all topics data</div>
              </div>
            </Button>
            <Button
              type="button"
              onClick={() => window.location.href = '/admin/export/users'}
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2 bg-white border-gray-200 hover:bg-gray-50"
            >
              <Download className="w-6 h-6 text-gray-600" />
              <div className="text-center">
                <div className="font-medium">Export Users</div>
                <div className="text-sm text-gray-500">Download user data</div>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Logout */}
      <div className="pt-6 border-t border-gray-200">
        <Button
          type="button"
          onClick={onLogout}
          variant="destructive"
          className="w-full bg-red-500 hover:bg-red-600 text-white py-4 text-lg font-medium"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}