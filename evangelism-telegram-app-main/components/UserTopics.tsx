import { useState, useEffect } from 'react';
import { Search, Filter, Loader2, SortAsc, Grid, List, Award, TrendingUp } from 'lucide-react';
import { User, Topic } from '../types';
import { api } from '../services/api';
import { TopicCard } from './TopicCard';
import { LessonViewer } from './LessonViewer';

interface UserTopicsProps {
  user: User;
}

export function UserTopics({ user }: UserTopicsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'title' | 'progress' | 'difficulty'>('title');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTopics = async () => {
      try {
        const data = await api.getTopics();
        setTopics(data);
      } catch (err) {
        console.error('Failed to load topics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTopics();
  }, []);

  const categories = ['all', ...Array.from(new Set(topics.map(t => t.category)))];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced'];
  
  // Filter and sort topics
  const filteredAndSortedTopics = topics
    .filter(topic => {
      const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           topic.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || topic.category === selectedCategory;
      const matchesDifficulty = selectedDifficulty === 'all' || topic.difficulty === selectedDifficulty;
      return matchesSearch && matchesCategory && matchesDifficulty && topic.published;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'progress':
          const progressA = user.progress[a.id] || 0;
          const progressB = user.progress[b.id] || 0;
          return progressB - progressA;
        case 'difficulty':
          const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        default:
          return a.title.localeCompare(b.title);
      }
    });

  const selectedTopic = topics.find(t => t.id === selectedTopicId);

  // Calculate stats
  const stats = {
    total: topics.filter(t => t.published).length,
    completed: Object.values(user.progress).filter(p => p === 100).length,
    inProgress: Object.values(user.progress).filter(p => p > 0 && p < 100).length,
    totalProgress: Math.round(
      Object.values(user.progress).reduce((sum, progress) => sum + progress, 0) / 
      Math.max(topics.filter(t => t.published).length, 1)
    )
  };

  if (selectedTopic) {
    return (
      <LessonViewer
        topic={selectedTopic}
        user={user}
        onClose={() => setSelectedTopicId(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin mx-auto" />
          <p className="text-gray-600">Loading your topics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Stats */}
      <header className="bg-white border-b border-gray-200 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Learning Topics</h1>
            <p className="text-sm text-gray-600 mt-1">Continue your spiritual growth journey</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-orange-100 text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-orange-100 text-orange-600' : 'text-gray-400 hover:text-gray-600'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-blue-600">{stats.total}</div>
            <div className="text-xs text-blue-600">Total Topics</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-green-600">{stats.completed}</div>
            <div className="text-xs text-green-600">Completed</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-orange-600">{stats.inProgress}</div>
            <div className="text-xs text-orange-600">In Progress</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3 text-center">
            <div className="text-lg font-bold text-purple-600">{stats.totalProgress}%</div>
            <div className="text-xs text-purple-600">Overall Progress</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-2 items-center">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>

            {/* Difficulty Filter */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            >
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty === 'all' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            >
              <option value="title">Sort by Title</option>
              <option value="progress">Sort by Progress</option>
              <option value="difficulty">Sort by Difficulty</option>
            </select>

            {/* Results count */}
            <span className="text-sm text-gray-500 ml-auto">
              {filteredAndSortedTopics.length} topic{filteredAndSortedTopics.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </header>

      {/* Topics List */}
      <div className="p-4">
        {filteredAndSortedTopics.length > 0 ? (
          <div className={viewMode === 'grid' ? 'space-y-3' : 'grid gap-4 md:grid-cols-2'}>
            {filteredAndSortedTopics.map(topic => (
              <TopicCard
                key={topic.id}
                topic={topic}
                progress={user.progress[topic.id] || 0}
                onClick={() => setSelectedTopicId(topic.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <Filter className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No topics found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              {searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all'
                ? 'Try adjusting your search terms or filters to find more topics.'
                : 'No topics are available yet. Check back later for new content!'
              }
            </p>
            {(searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                title="Clear all filters"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Motivational Footer */}
      {filteredAndSortedTopics.length > 0 && stats.completed > 0 && (
        <div className="p-4">
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl p-6 text-white text-center">
            <Award className="w-8 h-8 mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Great Progress!</h3>
            <p className="text-sm opacity-90">
              You've completed {stats.completed} topic{stats.completed !== 1 ? 's' : ''}. Keep up the excellent work!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}