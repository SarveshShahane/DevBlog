
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getPostComments, addComment } from '../app/features/postSlice';

function CommentItem({ comment }) {
  const [expanded, setExpanded] = React.useState(false);
  const isLong = comment.text.length > 65;
  const displayText = expanded || !isLong ? comment.text : comment.text.slice(0, 65) + '...';
  return (
    <li className="flex gap-3 items-start">
      <img
        src={comment.user?.avatar || '/default-avatar.png'}
        alt={comment.user?.name || 'User'}
        className="w-8 h-8 rounded-full object-cover border"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-gray-800">{comment.user?.name || 'User'}</span>
          <span className="text-xs text-gray-400">{comment.createdAt ? new Date(comment.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</span>
        </div>
        <p className="text-gray-700 text-sm mt-1 break-words">
          {displayText}
          {isLong && (
            <button
              className="ml-2 text-blue-600 hover:underline text-xs font-medium"
              onClick={() => setExpanded(e => !e)}
            >
              {expanded ? 'Show Less' : 'Read More'}
            </button>
          )}
        </p>
      </div>
    </li>
  );
}

function CommentsSection({ postId }) {
  const dispatch = useDispatch();
  const { comments, commentLoading } = useSelector(state => state.posts);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (postId) {
      dispatch(getPostComments({ id: postId }));
    }
  }, [dispatch, postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Comment cannot be empty.');
      return;
    }
    setError('');
    const result = await dispatch(addComment({ id: postId, text }));
    if (!result.error) {
      setText('');
    } else {
      setError(result.error.message || 'Failed to add comment.');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          className="flex-1 border rounded px-3 py-2 text-sm"
          placeholder="Add a comment..."
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={commentLoading}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold disabled:opacity-50"
          disabled={commentLoading || !text.trim()}
        >
          {commentLoading ? 'Posting...' : 'Post'}
        </button>
      </form>
      {error && <div className="text-red-500 text-xs mb-2">{error}</div>}
      <div>
        {commentLoading && comments.length === 0 ? (
          <div className="text-gray-400 text-sm">Loading comments...</div>
        ) : comments.length === 0 ? (
          <div className="text-gray-400 text-sm">No comments yet.</div>
        ) : (
          <ul className="space-y-4">
            {comments.map((comment) => (
              <CommentItem key={comment._id} comment={comment} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default CommentsSection;
