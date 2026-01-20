import { useState } from 'react';
import { Heart, MessageCircle, Send, Smile } from 'lucide-react';
import { Topic, TopicComment } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface TopicReactionsProps {
  topic: Topic;
  userId: string;
  userName: string;
  onReact: (emoji: string) => void;
  onComment: (content: string) => void;
  onReactToComment: (commentId: string, emoji: string) => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😊', '🔥', '👏', '🙏'];

export function TopicReactions({ 
  topic, 
  userId, 
  userName, 
  onReact, 
  onComment, 
  onReactToComment 
}: TopicReactionsProps) {
  const [showReactions, setShowReactions] = useState(false);
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  const handleReact = (emoji: string) => {
    onReact(emoji);
    setShowReactions(false);
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      onComment(comment.trim());
      setComment('');
    }
  };

  const hasUserReacted = (emoji: string) => {
    return topic.reactions?.[emoji]?.includes(userId) || false;
  };

  const hasUserReactedToComment = (comment: TopicComment, emoji: string) => {
    return comment.reactions?.[emoji]?.includes(userId) || false;
  };

  return (
    <div className="border-t border-gray-200 pt-4 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {topic.reactions && Object.entries(topic.reactions).map(([emoji, userIds]) => (
          userIds.length > 0 && (
            <button
              key={emoji}
              onClick={() => handleReact(emoji)}
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm transition-colors ${
                hasUserReacted(emoji)
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{emoji}</span>
              <span>{userIds.length}</span>
            </button>
          )
        ))}
        
        <div className="relative">
          <button
            onClick={() => setShowReactions(!showReactions)}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <Smile className="w-4 h-4" />
            <span className="text-sm">React</span>
          </button>
          
          {showReactions && (
            <div className="absolute bottom-full mb-2 left-0 bg-white border border-gray-200 rounded-xl shadow-lg p-2 flex gap-1 z-10">
              {REACTION_EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => handleReact(emoji)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">
            {topic.comments?.length || 0} Comments
          </span>
        </button>
      </div>

      {showComments && (
        <div className="space-y-4">
          <form onSubmit={handleComment} className="flex gap-2">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1"
            />
            <Button type="submit" size="sm" disabled={!comment.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>

          <div className="space-y-3">
            {topic.comments?.map(comment => (
              <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="font-medium text-gray-900">{comment.userName}</span>
                    <span className="text-xs text-gray-500 ml-2">
                      {new Date(comment.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-2">{comment.content}</p>
                
                <div className="flex items-center gap-2 flex-wrap">
                  {comment.reactions && Object.entries(comment.reactions).map(([emoji, userIds]) => (
                    userIds.length > 0 && (
                      <button
                        key={emoji}
                        onClick={() => onReactToComment(comment.id, emoji)}
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors ${
                          hasUserReactedToComment(comment, emoji)
                            ? 'bg-blue-100 text-blue-700 border border-blue-200'
                            : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        <span>{emoji}</span>
                        <span>{userIds.length}</span>
                      </button>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}