import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser, checkAuth, selectAuth } from '../app/features/authSlice.js';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isLoading, error } = useSelector(selectAuth);
  const [dashboard, setDashboard] = useState(null);
  const [loadingDash, setLoadingDash] = useState(true);
  const [dashError, setDashError] = useState(null);

  useEffect(() => {
    if (!user) {
      dispatch(checkAuth());
    }
  }, [dispatch, user]);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (user && user.id) {
        setLoadingDash(true);
        setDashError(null);
        try {
          const res = await axios.get(`/users/dashboard/${user.id}`);
          setDashboard(res.data);
        } catch (err) {
          setDashError(err.response?.data?.message || 'Failed to load dashboard info');
        } finally {
          setLoadingDash(false);
        }
      }
    };
    fetchDashboard();
  }, [user]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isLoading || loadingDash) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || dashError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600 text-center">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p>{error || dashError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">User Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              {dashboard?.user && (
                <div className="flex items-center space-x-3">
                  {dashboard.user.avatar ? (
                    <img
                      className="h-8 w-8 rounded-full object-cover"
                      src={dashboard.user.avatar}
                      alt={dashboard.user.name}
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                      {dashboard.user.name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-700">
                    {dashboard.user.name}
                  </span>
                </div>
              )}
              <Link
                to="/home"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
              >
                Home
              </Link>
              <Link
                to="/profile"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
              >
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {dashboard?.user ? (
            <div className="space-y-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Welcome back, {dashboard.user.name}!
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Account Information</h3>
                      <dl className="mt-2 space-y-2">
                        <div>
                          <dt className="text-sm text-gray-600">Name:</dt>
                          <dd className="text-sm font-medium text-gray-900">{dashboard.user.name}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-gray-600">Email:</dt>
                          <dd className="text-sm font-medium text-gray-900">{dashboard.user.email}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-gray-600">Member since:</dt>
                          <dd className="text-sm font-medium text-gray-900">
                            {dashboard.user.joinedAt ? new Date(dashboard.user.joinedAt).toLocaleDateString() : 'N/A'}
                          </dd>
                        </div>
                        {dashboard.user.bio && (
                          <div>
                            <dt className="text-sm text-gray-600">Bio:</dt>
                            <dd className="text-sm font-medium text-gray-900">{dashboard.user.bio}</dd>
                          </div>
                        )}
                      </dl>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Statistics</h3>
                      <dl className="mt-2 space-y-2">
                        <div>
                          <dt className="text-sm text-gray-600">Posts:</dt>
                          <dd className="text-sm font-medium text-gray-900">{dashboard.postCount || 0}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-gray-600">Likes:</dt>
                          <dd className="text-sm font-medium text-gray-900">{dashboard.totalLikes || 0}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {dashboard.recentPosts && dashboard.recentPosts.length > 0 && dashboard.recentPosts.map(post => (
                      <div key={post._id} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-gray-600">Published a new post "{post.title}"</span>
                        <span className="text-xs text-gray-400">{post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                    ))}
                    {dashboard.recentComments && dashboard.recentComments.length > 0 && dashboard.recentComments.map(comment => (
                      <div key={comment._id} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        <span className="text-sm text-gray-600">Commented on "{comment.post?.title || 'a post'}": {comment.text.slice(0, 40)}{comment.text.length > 40 ? '...' : ''}</span>
                        <span className="text-xs text-gray-400">{comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                    ))}
                    {(!dashboard.recentPosts?.length && !dashboard.recentComments?.length) && (
                      <div className="text-gray-500 text-sm">No recent activity yet.</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link to="/create-post" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200 text-center">Create Post</Link>
                    <Link to="/home" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200 text-center">View All Posts</Link>
                    <Link to="/my-posts" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200 text-center">My Posts</Link>
                    <Link to="/profile" className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200 text-center">Edit Profile</Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-gray-600">Loading user information...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
