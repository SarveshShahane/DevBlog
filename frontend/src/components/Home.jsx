import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { 
  getAllPosts, 
  getPostsByTag, 
  toggleLikePost,
  resetPosts 
} from '../app/features/postSlice.js';
import { selectAuth, logoutUser } from '../app/features/authSlice.js';

function UserDropdown({ user, handleLogout }) {
  const [open, setOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="text-sm font-medium text-gray-700 hover:text-gray-900 focus:outline-none"
        onClick={() => setOpen(o => !o)}
        tabIndex={0}
      >
        {user.name}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
          <Link
            to="/dashboard"
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            onClick={() => setOpen(false)}
          >
            Dashboard
          </Link>
          <Link
            to="/profile"
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            onClick={() => setOpen(false)}
          >
            Profile
          </Link>
          <Link
            to="/my-posts"
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            onClick={() => setOpen(false)}
          >
            My Posts
          </Link>
          <button
            onClick={() => { setOpen(false); handleLogout(); }}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(selectAuth);
  const { posts, loading, error, pagination } = useSelector(state => state.posts);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('latest');

  const popularTags = [
    'JavaScript', 'React', 'Node.js', 'Python', 'MongoDB', 
    'CSS', 'HTML', 'TypeScript', 'Express', 'API'
  ];

  useEffect(() => {
    fetchPosts();
  }, [currentPage, selectedTag, searchTerm]);

  const fetchPosts = async () => {
    try {
      if (selectedTag) {
        await dispatch(getPostsByTag({ 
          tag: selectedTag, 
          page: currentPage, 
          limit: 10 
        }));
      } else {
        await dispatch(getAllPosts({ 
          page: currentPage, 
          limit: 10,
          ...(searchTerm && { search: searchTerm })
        }));
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPosts();
  };

  const handleTagFilter = (tag) => {
    setSelectedTag(tag === selectedTag ? '' : tag);
    setCurrentPage(1);
  };

  const handleLike = async (postId) => {
    try {
      await dispatch(toggleLikePost({ id: postId }));
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedTag('');
    setCurrentPage(1);
    dispatch(resetPosts());
    fetchPosts();
  };

  const CardImageSlider = ({ images }) => {
    const [current, setCurrent] = React.useState(0);
    if (!images || images.length === 0) return null;
    const next = (e) => {
      e.stopPropagation();
      setCurrent((c) => (c + 1) % images.length);
    };
    const prev = (e) => {
      e.stopPropagation();
      setCurrent((c) => (c - 1 + images.length) % images.length);
    };
    return (
      <div className="relative flex items-center justify-center w-full mb-4 group">
        <img
          src={images[current]}
          alt={`slide-${current}`}
         className="w-100  h-fit object-contain rounded-lg border bg-gray-100"
        />
        {images.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-1 shadow hover:bg-blue-100 opacity-0 group-hover:opacity-100 transition" tabIndex={-1}>
              <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-1 shadow hover:bg-blue-100 opacity-0 group-hover:opacity-100 transition" tabIndex={-1}>
              <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {images.map((_, idx) => (
                <span key={idx} className={`inline-block w-1.5 h-1.5 rounded-full ${idx === current ? 'bg-blue-600' : 'bg-gray-300'}`}></span>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link to="/home" className="text-2xl font-bold text-blue-600">
                DevBlog
              </Link>
              <nav className="hidden md:flex space-x-6">
                <Link to="/home" className="text-gray-600 hover:text-gray-900">Home</Link>
                <Link to="/trending" className="text-gray-600 hover:text-gray-900">Trending</Link>
                <Link to="/categories" className="text-gray-600 hover:text-gray-900">Categories</Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              {user && (
                <>
                  <Link
                    to="/create-post"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                  >
                    Write
                  </Link>
                  <div className="flex items-center space-x-3">
                    {user.avatar ? (
                      <img
                        className="h-8 w-8 rounded-full object-cover"
                        src={user.avatar}
                        alt={user.name}
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <UserDropdown user={user} handleLogout={handleLogout} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
              
              <form onSubmit={handleSearch} className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Posts
                </label>
                <div className="flex">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by title or content..."
                    className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r-md text-sm font-medium transition duration-200"
                  >
                    🔍
                  </button>
                </div>
              </form>
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Popular Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagFilter(tag)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition duration-200 ${
                        selectedTag === tag
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Sort By</h4>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Most Popular</option>
                  <option value="oldest">Oldest</option>
                  <option value="most-liked">Most Liked</option>
                </select>
              </div>

              {(searchTerm || selectedTag) && (
                <button
                  onClick={clearFilters}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </aside>

          <main className="lg:col-span-3">
            {(searchTerm || selectedTag) && (
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-blue-700">
                      Active filters: 
                      {searchTerm && <span className="font-medium"> Search: "{searchTerm}"</span>}
                      {selectedTag && <span className="font-medium"> Tag: "{selectedTag}"</span>}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading posts...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-600">{error}</p>
                <button
                  onClick={fetchPosts}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
                >
                  Retry
                </button>
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="space-y-6">
                {posts.map((post) => (
                  <article key={post._id} className="bg-white rounded-lg shadow hover:shadow-lg transition duration-200">
                    <div className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        {post.author?.avatar ? (
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={post.author.avatar}
                            alt={post.author.name}
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                            {post.author?.name?.charAt(0)?.toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {post.author?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <Link to={`/post/${post._id}`} className="block">
                        <h2 className="text-xl font-bold text-gray-900 mb-3 hover:text-blue-600 transition duration-200">
                          {post.title}
                        </h2>
                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {post.content?.text}
                        </p>
                      </Link>

                      {post.content?.images && post.content.images.length > 0 && (
                        <CardImageSlider images={post.content.images} />
                      )}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {post.tags.map((tag, index) => (
                            <span
                              key={index}
                              onClick={() => handleTagFilter(tag)}
                              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full cursor-pointer hover:bg-gray-200 transition duration-200"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center space-x-4">
                          <button
                            onClick={() => handleLike(post._id)}
                            className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition duration-200"
                          >
                            <span>❤️</span>
                            <span className="text-sm">{post.likesCount || 0}</span>
                          </button>
                          <Link
                            to={`/post/${post._id}#comments`}
                            className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition duration-200"
                          >
                            <span>💬</span>
                            <span className="text-sm">{post.commentsCount || 0}</span>
                          </Link>
                        </div>
                        <Link
                          to={`/post/${post._id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Read more →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}

                {pagination && pagination.totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mt-8">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    
                    {[...Array(pagination.totalPages)].map((_, index) => {
                      const page = index + 1;
                      if (
                        page === 1 ||
                        page === pagination.totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-2 border rounded-md text-sm font-medium ${
                              currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return <span key={page} className="px-2 text-gray-500">...</span>;
                      }
                      return null;
                    })}
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                      disabled={currentPage === pagination.totalPages}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📝</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || selectedTag
                    ? 'Try adjusting your search or filters.'
                    : 'Be the first to write a post!'}
                </p>
                {!searchTerm && !selectedTag && (
                  <Link
                    to="/create-post"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition duration-200"
                  >
                    Create Your First Post
                  </Link>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Home;
