import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPostsByAuthor, deletePost } from '../app/features/postSlice';
import { selectAuth } from '../app/features/authSlice';
import { Link, useNavigate } from 'react-router-dom';

const MyPosts = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(selectAuth);
  const { posts, loading, error } = useSelector(state => state.posts);

  useEffect(() => {
    if (user && user.id) {
      dispatch(getPostsByAuthor({ authorId: user.id }));
    }
  }, [dispatch, user]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      dispatch(deletePost({ id }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">My Posts</h1>
      {loading && (
        <div className="text-center py-8 text-blue-500">Loading your posts...</div>
      )}
      {error && (
        <div className="text-center py-8 text-red-500">{error}</div>
      )}
      {!loading && !error && posts && posts.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          You haven't written any posts yet.<br />
          <Link to="/create-post" className="text-blue-600 hover:underline">Create your first post</Link>
        </div>
      )}
      <div className="space-y-6">
        {posts && posts.map(post => (
          <div key={post._id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <Link to={`/post/${post._id}`} className="text-xl font-semibold text-blue-700 hover:underline">
                {post.title}
              </Link>
              <p className="text-gray-600 mt-1 mb-2 line-clamp-2">{post.content?.text}</p>
              <div className="text-xs text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {post.tags && post.tags.map(tag => (
                  <span key={tag} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs">#{tag}</span>
                ))}
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2">
              <Link to={`/edit-post/${post._id}`} className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded font-medium text-sm transition">Edit</Link>
              <button onClick={() => handleDelete(post._id)} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded font-medium text-sm transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyPosts;