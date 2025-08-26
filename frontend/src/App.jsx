import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth, selectAuth } from './app/features/authSlice.js';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Home from './components/Home.jsx';
import Dashboard from './components/Dashboard.jsx';
import Profile from './components/Profile.jsx';
import PostDetail from './components/PostDetail.jsx';
import CreatePost from './components/CreatePost.jsx';
import MyPosts from './components/MyPosts.jsx';
import EditPost from './components/EditPost.jsx';
const App = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading, isInitialized } = useSelector(selectAuth);

  useEffect(() => {
    if (!isInitialized) {
      dispatch(checkAuth());
    }
  }, [dispatch, isInitialized]);

  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/home" replace /> : <Login />
          } 
        />
        <Route 
          path="/register" 
          element={
            isAuthenticated ? <Navigate to="/home" replace /> : <Register />
          } 
        />
        
        <Route 
          path="/home" 
          element={
            isAuthenticated ? <Home /> : <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/profile" 
          element={
            isAuthenticated ? <Profile /> : <Navigate to="/login" replace />
          } 
        />
        <Route
          path='/post/:id'
          element={
            isAuthenticated ? <PostDetail /> : <Navigate to="/login" replace />
          }
        />
         <Route
          path='/create-post'
          element={
            isAuthenticated ? <CreatePost /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path='/my-posts'
          element={
            isAuthenticated ? <MyPosts /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path='/edit-post/:id'
          element={
            isAuthenticated ? <EditPost /> : <Navigate to="/login" replace />
          }
        />
        <Route 
          path="/" 
          element={
            <Navigate to={isAuthenticated ? "/home" : "/login"} replace />
          } 
        />
        
        <Route 
          path="*" 
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-gray-600 mb-8">Page not found</p>
                <Navigate to={isAuthenticated ? "/home" : "/login"} replace />
              </div>
            </div>
          } 
        />
      </Routes>
    </div>
  );
};

export default App;