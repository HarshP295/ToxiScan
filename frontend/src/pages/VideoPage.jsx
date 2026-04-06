import React, { useState, useEffect } from 'react';

const VideoPage = () => {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchComments = async () => {
    try {
      const response = await fetch('http://localhost:8000/comments');
      if (response.ok) {
        const data = await response.json();
        // For video page, only show approved comments
        setComments(data.filter(c => c.status === 'approved'));
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleSubmit = async (e, sampleText = null) => {
    if (e) e.preventDefault();
    const textToSubmit = sampleText || comment;
    
    if (!textToSubmit.trim()) return;

    setLoading(true);
    setFeedback(null);

    try {
      const response = await fetch('http://localhost:8000/comment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: textToSubmit }),
      });

      if (!response.ok) throw new Error('Failed to post comment');

      const data = await response.json();
      
      if (data.status === 'rejected') {
        setFeedback({
          type: 'error',
          message: 'Comment removed due to high toxicity. Please maintain a respectful environment.'
        });
      } else {
        setFeedback({
          type: 'success',
          message: 'Comment posted successfully.'
        });
      }
      
      setComment('');
      fetchComments(); // Refresh list
    } catch (error) {
      setFeedback({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
      
      // Clear feedback after 4 seconds
      setTimeout(() => {
        setFeedback(null);
      }, 4000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Video & Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player Placeholder */}
          <div className="bg-black rounded-2xl aspect-video w-full flex items-center justify-center relative overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-900 to-slate-900 opacity-90"></div>
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm cursor-pointer hover:bg-white/20 transition">
                <svg className="w-10 h-10 text-white ml-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              </div>
              <h2 className="text-white font-bold text-xl">The Future of AI Moderation</h2>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">{comments.length} Comments</h2>
            
            {/* Comment Input */}
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-brand-600 font-bold">U</span>
              </div>
              <div className="flex-1 space-y-3">
                <form onSubmit={handleSubmit}>
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full border-b border-slate-300 focus:border-brand-600 focus:ring-0 px-0 py-2 bg-transparent transition-colors disabled:opacity-50"
                    disabled={loading}
                  />
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => handleSubmit(null, "This video is amazing, great work!")}
                        className="text-xs font-semibold px-3 py-1.5 bg-green-50 text-green-700 rounded-full hover:bg-green-100 transition"
                      >
                        Try Safe
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleSubmit(null, "You are a stupid idiot and I hate this.")}
                        className="text-xs font-semibold px-3 py-1.5 bg-red-50 text-red-700 rounded-full hover:bg-red-100 transition"
                      >
                        Try Toxic
                      </button>
                    </div>
                    <div className="flex gap-2">
                      {comment && (
                        <button 
                          type="button" 
                          onClick={() => setComment('')}
                          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-full transition"
                        >
                          Cancel
                        </button>
                      )}
                      <button 
                        type="submit" 
                        disabled={loading || !comment.trim()}
                        className={`px-4 py-2 text-sm font-bold text-white rounded-full transition flex items-center gap-2 ${
                          loading || !comment.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700'
                        }`}
                      >
                        {loading && (
                          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        )}
                        Comment
                      </button>
                    </div>
                  </div>
                </form>

                {/* Feedback Message */}
                {feedback && (
                  <div className={`p-4 rounded-xl text-sm font-medium animate-fade-in-up ${
                    feedback.type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
                  }`}>
                    <div className="flex items-center gap-2">
                      {feedback.type === 'error' ? '🚫' : '✅'}
                      {feedback.message}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Comments List */}
            <div className="mt-8 space-y-6">
              {comments.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  No comments yet. Be the first to start the conversation!
                </div>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-4 animate-fade-in-up">
                    <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0 text-slate-500 font-bold">
                      {c.text.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">@user{c.id}</span>
                        <span className="text-xs text-slate-500">
                          {new Date(c.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <p className="text-slate-800 mt-1">{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Up Next */}
        <div className="hidden lg:block space-y-4">
          <h3 className="font-bold text-slate-900">Up Next</h3>
          {[1,2,3].map(i => (
            <div key={i} className="flex gap-2 group cursor-pointer">
              <div className="w-40 bg-slate-200 rounded-lg aspect-video flex-shrink-0 relative overflow-hidden">
                 <div className="absolute inset-0 bg-slate-800 opacity-10 group-hover:opacity-0 transition"></div>
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-900 leading-tight group-hover:text-brand-600 transition line-clamp-2">Understanding Machine Learning Bias in 2026</h4>
                <p className="text-xs text-slate-500 mt-1">Tech Channel</p>
                <p className="text-xs text-slate-500">12K views</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoPage;
