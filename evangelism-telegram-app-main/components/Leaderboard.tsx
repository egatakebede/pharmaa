import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Clock, BookOpen, TrendingUp, Users } from 'lucide-react';
import { User } from '../types';

interface LeaderboardEntry {
  id: string;
  name: string;
  completedTopics: number;
  totalProgress: number;
  timeSpent: number; // in minutes
  streak: number;
  rank: number;
}

interface LeaderboardProps {
  currentUser: User;
}

export function Leaderboard({ currentUser }: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('week');

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe]);

  const fetchLeaderboard = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/leaderboard?timeframe=${timeframe}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">#{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200';
      case 2: return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200';
      case 3: return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200';
      default: return 'bg-white border-gray-200';
    }
  };

  const currentUserEntry = leaderboard.find(entry => entry.id === currentUser.id);

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 space-y-4">
        <div className="animate-pulse space-y-3">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-16 bg-gray-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-gray-900">Leaderboard</h2>
        </div>
        
        {/* Timeframe Selector */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          {(['week', 'month', 'all'] as const).map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setTimeframe(period)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                timeframe === period
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title={`Show ${period === 'all' ? 'all time' : `this ${period}`} rankings`}
            >
              {period === 'all' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Current User Highlight */}
      {currentUserEntry && currentUserEntry.rank > 3 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-orange-600">#{currentUserEntry.rank}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Your Rank</p>
                <p className="text-sm text-gray-600">{currentUserEntry.completedTopics} topics completed</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{formatTime(currentUserEntry.timeSpent)}</p>
              <p className="text-xs text-gray-500">time spent</p>
            </div>
          </div>
        </div>
      )}

      {/* Top Rankings */}
      <div className="space-y-3">
        {leaderboard.slice(0, 10).map((entry) => (
          <div
            key={entry.id}
            className={`p-4 rounded-lg border transition-all ${getRankBg(entry.rank)} ${
              entry.id === currentUser.id ? 'ring-2 ring-orange-200' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              {/* Rank */}
              <div className="flex-shrink-0">
                {getRankIcon(entry.rank)}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`font-medium truncate ${
                    entry.id === currentUser.id ? 'text-orange-600' : 'text-gray-900'
                  }`}>
                    {entry.name}
                    {entry.id === currentUser.id && (
                      <span className="text-xs text-orange-500 ml-1">(You)</span>
                    )}
                  </p>
                  {entry.streak > 0 && (
                    <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                      🔥 {entry.streak}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {entry.completedTopics} topics
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(entry.timeSpent)}
                  </span>
                </div>
              </div>

              {/* Progress */}
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">{entry.totalProgress}%</p>
                <p className="text-xs text-gray-500">progress</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    entry.rank === 1 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                    entry.rank === 2 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                    entry.rank === 3 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                    'bg-gradient-to-r from-orange-400 to-orange-500'
                  }`}
                  style={{ width: `${entry.totalProgress}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Footer */}
      <div className="border-t pt-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-lg font-bold text-gray-900">{leaderboard.length}</p>
            <p className="text-xs text-gray-500">Total Learners</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {Math.round(leaderboard.reduce((sum, entry) => sum + entry.timeSpent, 0) / 60)}h
            </p>
            <p className="text-xs text-gray-500">Total Study Time</p>
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {Math.round(leaderboard.reduce((sum, entry) => sum + entry.totalProgress, 0) / leaderboard.length)}%
            </p>
            <p className="text-xs text-gray-500">Avg Progress</p>
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      {currentUserEntry && (
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg p-4 text-white text-center">
          <Users className="w-6 h-6 mx-auto mb-2" />
          <p className="text-sm">
            {currentUserEntry.rank === 1 
              ? "🎉 You're leading the pack! Keep up the amazing work!"
              : currentUserEntry.rank <= 3
              ? "🏆 You're in the top 3! So close to the top!"
              : currentUserEntry.rank <= 10
              ? "📈 You're in the top 10! Keep climbing!"
              : "💪 Every step counts! Keep learning and growing!"
            }
          </p>
        </div>
      )}
    </div>
  );
}