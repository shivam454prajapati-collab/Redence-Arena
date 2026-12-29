import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getGameComments, addGameComment, deleteGameComment } from '../../api/commentsApi.js';
import useAuthStore from '../../store/authStore.js';

export default function GameComments({ gameSlug }) {
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['comments', gameSlug],
    queryFn: () => getGameComments(gameSlug).then((r) => r.data.data),
    enabled: Boolean(gameSlug),
  });

  const addMutation = useMutation({
    mutationFn: (payload) => addGameComment(gameSlug, payload),
    onSuccess: () => {
      setContent('');
      setRating(0);
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['comments', gameSlug] });
      queryClient.invalidateQueries({ queryKey: ['game', gameSlug] });
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || 'Failed to post comment');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId) => deleteGameComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', gameSlug] });
      queryClient.invalidateQueries({ queryKey: ['game', gameSlug] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setErrorMsg('Write a comment before posting.');
      return;
    }
    setErrorMsg('');
    addMutation.mutate({
      content: trimmed,
      ...(rating > 0 ? { rating } : {}),
    });
  };

  const comments = data?.comments || [];
  const total = data?.pagination?.total ?? comments.length;

  return (
    <section className="bg-game-card border border-game-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 bg-primary-600 rounded-full" />
          <h2 className="font-orbitron font-bold text-white text-base">
            Comments <span className="text-gray-500 text-sm font-inter font-normal">({total})</span>
          </h2>
        </div>
      </div>

      {/* Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-6 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-inter">Rate (optional):</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? 0 : star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <svg
                    className={`w-5 h-5 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Share your thoughts, tips, or high score..."
            className="w-full bg-game-surface border border-game-border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 font-inter outline-none focus:border-primary-600 transition-colors resize-none"
          />

          {errorMsg && (
            <p className="text-xs text-red-400 font-inter">{errorMsg}</p>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-inter">{content.length}/500</span>
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="btn-primary text-sm py-2 px-5 disabled:opacity-50"
            >
              {addMutation.isPending ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-6 rounded-xl border border-game-border bg-game-surface px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-sm text-gray-400 font-inter">
            Sign in to rate this game and leave a comment.
          </p>
          <Link to="/login" className="btn-primary text-xs py-1.5 px-4 flex-shrink-0">
            Login
          </Link>
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <p className="text-sm text-gray-500 font-inter">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-500 font-inter text-center py-6">
          No comments yet. Be the first to review this game!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const canDelete =
              isAuthenticated &&
              (user?._id === comment.userId || user?.id === comment.userId || user?.role === 'admin');

            return (
              <div
                key={comment._id}
                className="rounded-xl border border-game-border bg-game-surface p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-primary-600/20 border border-primary-600/40 flex items-center justify-center text-primary-400 text-xs font-bold">
                      {comment.userName?.[0]?.toUpperCase() || 'P'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white font-inter leading-tight">
                        {comment.userName}
                      </p>
                      <p className="text-[11px] text-gray-500 font-inter">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {comment.rating && (
                      <span className="text-xs text-yellow-400 font-inter font-semibold">
                        ★ {comment.rating}/5
                      </span>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(comment._id)}
                        disabled={deleteMutation.isPending}
                        className="text-xs text-gray-500 hover:text-red-400 transition-colors font-inter"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-300 font-inter whitespace-pre-wrap break-words">
                  {comment.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
