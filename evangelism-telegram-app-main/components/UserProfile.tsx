import { useState } from 'react';
import { 
  User as UserIcon, 
  Globe, 
  HelpCircle, 
  LogOut, 
  MessageSquare, 
  Mail, 
  Trophy, 
  Settings, 
  Bell, 
  Moon, 
  Sun,
  Shield,
  Download,
  ChevronRight
} from 'lucide-react';
import { User } from '../types';
import { Leaderboard } from './Leaderboard';
import { toast } from 'sonner';

interface UserProfileProps {
  user: User;
  onLogout: () => void;
  setActiveTab: (tab: 'home' | 'topics' | 'progress' | 'contact' | 'profile') => void;
}

export function UserProfile({ user, onLogout, setActiveTab }: UserProfileProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState(user.language || 'en');

  const handleLanguageChange = async (newLanguage: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      await fetch('/api/user/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ language: newLanguage }),
      });
      setLanguage(newLanguage);
      toast.success('Language updated successfully');
    } catch (error) {
      toast.error('Failed to update language');
    }
  };

  const handleExportData = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/user/export', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${user.name}-data.json`;
        a.click();
        toast.success('Data exported successfully');
      }
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  const completedTopics = Object.values(user.progress).filter(p => p === 100).length;
  const totalProgress = Math.round(
    Object.values(user.progress).reduce((sum, p) => sum + p, 0) / 
    Math.max(Object.keys(user.progress).length, 1)
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <UserIcon className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-semibold">{user.name}</h1>
              <p className="text-orange-100 text-sm">{user.email || 'Learner'}</p>
              <div className="flex items-center gap-4 mt-2 text-sm">
                <span>{completedTopics} topics completed</span>
                <span>{totalProgress}% progress</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="p-4 border-b border-gray-100">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-orange-600">{completedTopics}</div>
              <div className="text-xs text-gray-500">Completed</div>
            </div>
            <div>
              <div className="text-lg font-bold text-blue-600">{totalProgress}%</div>
              <div className="text-xs text-gray-500">Progress</div>
            </div>
            <div>
              <div className="text-lg font-bold text-green-600">
                {Object.keys(user.progress).length}
              </div>
              <div className="text-xs text-gray-500">Topics</div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <section className="p-4 space-y-2">
          {/* Leaderboard */}
          <button
            type="button"
            onClick={() => setShowLeaderboard(true)}
            className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors rounded-lg"
            title="View leaderboard rankings"
          >
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900 font-medium">Leaderboard</p>
              <p className="text-xs text-gray-500">See how you rank among peers</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors rounded-lg"
            title="Open settings"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Settings className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900 font-medium">Settings</p>
              <p className="text-xs text-gray-500">Preferences and privacy</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Contact Support */}
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors rounded-lg"
            title="Contact support"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900 font-medium">Contact Support</p>
              <p className="text-xs text-gray-500">Get help with your account</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Help & FAQ */}
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors rounded-lg"
            title="Help and FAQ"
          >
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900 font-medium">Help & FAQ</p>
              <p className="text-xs text-gray-500">Find answers to common questions</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Report Issue */}
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors rounded-lg"
            title="Report an issue"
          >
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <Mail className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-gray-900 font-medium">Report an Issue</p>
              <p className="text-xs text-gray-500">Something not working?</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </section>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onLogout}
            className="w-full bg-red-50 text-red-600 py-3 px-6 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
            title="Log out of your account"
          >
            <LogOut className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </div>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Leaderboard</h2>
              <button
                type="button"
                onClick={() => setShowLeaderboard(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                title="Close leaderboard"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <Leaderboard currentUser={user} />
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                title="Close settings"
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 space-y-6">
              {/* Language Settings */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Language</h3>
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="en">English</option>
                  <option value="am">Amharic (አማርኛ)</option>
                  <option value="om">Afaan Oromo</option>
                  <option value="ti">Tigrigna (ትግርኛ)</option>
                </select>
              </div>

              {/* Notifications */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Notifications</h3>
                <label className="flex items-center justify-between p-3 border border-gray-200 rounded-lg cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-900">Push Notifications</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                </label>
              </div>

              {/* Theme */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Appearance</h3>
                <label className="flex items-center justify-between p-3 border border-gray-200 rounded-lg cursor-pointer">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-600" />}
                    <span className="text-gray-900">Dark Mode</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={(e) => setDarkMode(e.target.checked)}
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                </label>
              </div>

              {/* Privacy */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">Privacy & Data</h3>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="w-full p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
                  title="Export your data"
                >
                  <Download className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">Export My Data</span>
                </button>
              </div>

              {/* Account Info */}
              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Account Information</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Name:</span>
                    <span className="font-medium text-gray-900">{user.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Email:</span>
                    <span className="font-medium text-gray-900">{user.email || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Member since:</span>
                    <span className="font-medium text-gray-900">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}