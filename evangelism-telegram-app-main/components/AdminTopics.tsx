import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Filter, MoreVertical, Copy, Archive } from 'lucide-react';
import { Topic } from '../types';
import { TopicEditor } from './TopicEditor';
import { toast } from 'sonner';

export function AdminTopics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [showPublishedOnly, setShowPublishedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/topics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTopics(data);
      }
    } catch (error) {
      console.error('Failed to fetch topics:', error);
      toast.error('Failed to load topics');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTopic = async (topic: Topic) => {
    const url = topic.id ? `/admin/topics/${topic.id}` : '/admin/topics';
    const method = topic.id ? 'PUT' : 'POST';

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(topic),
      });

      if (response.ok) {
        await fetchTopics();
        setIsEditorOpen(false);
        toast.success(topic.id ? 'Topic updated successfully' : 'Topic created successfully');
      }
    } catch (error) {
      console.error('Failed to save topic:', error);
      toast.error('Failed to save topic');
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    if (window.confirm('Are you sure you want to delete this topic?')) {
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`/admin/topics/${topicId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          await fetchTopics();
          toast.success('Topic deleted successfully');
        }
      } catch (error) {
        console.error('Failed to delete topic:', error);
        toast.error('Failed to delete topic');
      }
    }
  };

  const handleTogglePublished = async (topic: Topic) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/admin/topics/${topic.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...topic, published: !topic.published }),
      });

      if (response.ok) {
        await fetchTopics();
        toast.success(topic.published ? 'Topic unpublished' : 'Topic published');
      }
    } catch (error) {
      console.error('Failed to toggle topic status:', error);
      toast.error('Failed to update topic status');
    }
  };

  const handleDuplicateTopic = (topic: Topic) => {
    const duplicatedTopic = {
      ...topic,
      id: undefined,
      title: `${topic.title} (Copy)`,
      published: false,
    };
    setSelectedTopic(duplicatedTopic);
    setIsEditorOpen(true);
  };

  // Filter topics
  const categories = ['all', ...Array.from(new Set(topics.map(t => t.category)))];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced'];

  const filteredTopics = topics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         topic.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || topic.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || topic.difficulty === selectedDifficulty;
    const matchesPublished = !showPublishedOnly || topic.published;
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesPublished;
  });

  const stats = {
    total: topics.length,
    published: topics.filter(t => t.published).length,
    draft: topics.filter(t => !t.published).length,
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Topics</h1>
          <div className="flex gap-4 text-sm text-gray-600 mt-1">
            <span>{stats.total} total</span>
            <span>{stats.published} published</span>
            <span>{stats.draft} drafts</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedTopic(null);
            setIsEditorOpen(true);
          }}
          className="px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors flex items-center gap-2"
          title="Create new topic"
        >
          <Plus className="w-4 h-4" />
          Create Topic
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Filter className="w-4 h-4" />
          Filters
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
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
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {difficulties.map(difficulty => (
              <option key={difficulty} value={difficulty}>
                {difficulty === 'all' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </option>
            ))}
          </select>

          {/* Published Filter */}
          <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={showPublishedOnly}
              onChange={(e) => setShowPublishedOnly(e.target.checked)}
              className="w-4 h-4 text-orange-500 rounded"
            />
            <span className="text-sm text-gray-700">Published only</span>
          </label>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => (
          <div key={topic.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{topic.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    topic.published 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {topic.published ? 'Published' : 'Draft'}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    topic.difficulty === 'beginner' ? 'bg-blue-100 text-blue-700' :
                    topic.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {topic.difficulty}
                  </span>
                </div>
              </div>
              
              {/* Actions Dropdown */}
              <div className="relative group">
                <button
                  type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 rounded"
                  title="More actions"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic(topic);
                      setIsEditorOpen(true);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    title="Edit topic"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateTopic(topic)}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    title="Duplicate topic"
                  >
                    <Copy className="w-4 h-4" />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(topic)}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    title={topic.published ? "Unpublish topic" : "Publish topic"}
                  >
                    {topic.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {topic.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    title="Delete topic"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{topic.summary}</p>

            {/* Stats */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{topic.category}</span>
              <div className="flex items-center gap-3">
                <span>{topic.verses?.length || 0} verses</span>
                <span>{topic.quiz?.length || 0} questions</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTopics.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No topics found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || selectedCategory !== 'all' || selectedDifficulty !== 'all' || showPublishedOnly
              ? 'Try adjusting your filters or search terms'
              : 'Get started by creating your first topic'
            }
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic(null);
              setIsEditorOpen(true);
            }}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            title="Create new topic"
          >
            Create Your First Topic
          </button>
        </div>
      )}

      {/* Topic Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <TopicEditor
              topic={selectedTopic}
              onSave={handleSaveTopic}
              onClose={() => setIsEditorOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}