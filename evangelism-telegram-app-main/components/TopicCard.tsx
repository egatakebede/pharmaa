import { ChevronRight, Clock, BookOpen, CheckCircle, PlayCircle, Award } from 'lucide-react';
import { Topic } from '../types';

interface TopicCardProps {
  topic: Topic;
  progress: number;
  onClick: () => void;
}

export function TopicCard({ topic, progress, onClick }: TopicCardProps) {
  const isStarted = progress > 0;
  const isCompleted = progress === 100;
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = () => {
    if (isCompleted) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (isStarted) return <PlayCircle className="w-5 h-5 text-orange-600" />;
    return <BookOpen className="w-5 h-5 text-gray-400" />;
  };

  const getStatusText = () => {
    if (isCompleted) return 'Completed';
    if (isStarted) return 'In Progress';
    return 'Not Started';
  };

  const getStatusColor = () => {
    if (isCompleted) return 'text-green-600';
    if (isStarted) return 'text-orange-600';
    return 'text-gray-500';
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-all text-left group border border-gray-100 hover:border-orange-200"
      title={`Open ${topic.title} lesson`}
    >
      <div className="flex gap-4">
        {/* Status Icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
          isCompleted 
            ? 'bg-green-100 group-hover:bg-green-200' 
            : isStarted 
            ? 'bg-orange-100 group-hover:bg-orange-200'
            : 'bg-gray-100 group-hover:bg-gray-200'
        }`}>
          {getStatusIcon()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                {topic.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{topic.summary}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 group-hover:text-orange-600 transition-colors" />
          </div>

          {/* Meta Information */}
          <div className="flex items-center gap-3 text-xs">
            <span className={`px-2 py-1 rounded-full border ${getDifficultyColor(topic.difficulty)}`}>
              {topic.difficulty.charAt(0).toUpperCase() + topic.difficulty.slice(1)}
            </span>
            <span className="text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {topic.quiz?.length || 0} questions
            </span>
            <span className={`flex items-center gap-1 ${getStatusColor()}`}>
              {getStatusText()}
            </span>
          </div>

          {/* Progress Section */}
          {isStarted && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Progress</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-medium text-gray-900">{progress}%</span>
                  {isCompleted && <Award className="w-3 h-3 text-yellow-500" />}
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCompleted 
                      ? 'bg-gradient-to-r from-green-500 to-green-600' 
                      : 'bg-gradient-to-r from-orange-500 to-orange-600'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Category Tag */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
              {topic.category}
            </span>
            {topic.verses && topic.verses.length > 0 && (
              <span className="text-xs text-gray-500">
                {topic.verses.length} verse{topic.verses.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}