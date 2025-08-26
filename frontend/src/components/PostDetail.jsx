import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { getPostById } from '../app/features/postSlice';
import { useParams } from 'react-router-dom';
import '../App.css'
import CommentsSection from './CommentsSection';
const ImageSlider = ({ images }) => {
  const [current, setCurrent] = useState(0);
  if (!images || images.length === 0) return null;
  const next = () => setCurrent((c) => (c + 1) % images.length);
  const prev = () => setCurrent((c) => (c - 1 + images.length) % images.length);
  return (
    <div className="relative w-full flex flex-col items-center">
      <img
        src={images[current]}
        alt={`slide-${current}`}
        className="rounded-lg w-full max-h-96 object-contain border shadow"
      />
      {images.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-2 shadow hover:bg-blue-100">
            <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-2 shadow hover:bg-blue-100">
            <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, idx) => (
              <span key={idx} className={`inline-block w-2 h-2 rounded-full ${idx === current ? 'bg-blue-600' : 'bg-gray-300'}`}></span>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const PostDetail = () => {
  const { currentPost, loading } = useSelector(state => state.posts)
  const { id } = useParams();
  const dispatch = useDispatch();
  useEffect(() => {
    if (id) {
      dispatch(getPostById({ id }));
    }
  }, [dispatch, id]);
  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading post...</p>
        </div>
      ) : currentPost ? (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center gap-4 mb-4">
            <img
              className="w-12 h-12 rounded-full object-cover border"
              src={currentPost.author?.avatar || ''}
              alt="avatar"
            />
            <div>
              <p className="font-semibold text-gray-800">{currentPost.author?.name}</p>
              <p className="text-xs text-gray-500">
                {currentPost.createdAt ? new Date(currentPost.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
              </p>
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-2 text-gray-900">{currentPost.title}</h1>

          {currentPost.tags && currentPost.tags.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {currentPost.tags.map((tag, idx) => (
                <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">#{tag}</span>
              ))}
            </div>
          )}

          {currentPost.content?.images && currentPost.content.images.length > 0 && (
            <div className="mb-4">
              <ImageSlider images={currentPost.content.images} />
            </div>
          )}
          {currentPost.content?.video && (
            <div className="mb-4">
              <video src={currentPost.content.video} controls className="rounded-lg w-full max-h-96 object-contain border shadow" />
            </div>
          )}

          <div className="prose max-w-none mb-6">
            <p>{currentPost.content?.text}</p>
          </div>

          <div className="flex items-center gap-6 mb-4">
            <div className="flex items-center gap-1 text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.613 0-3.034.81-3.812 2.034C11.034 4.56 9.613 3.75 8 3.75 5.41 3.75 3.312 5.765 3.312 8.25c0 7.22 8.188 11.25 8.188 11.25s8.188-4.03 8.188-11.25z" />
              </svg>
              <span>{currentPost.likesCount || 0} Likes</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 12h9m-9 0a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zm9 0a4.5 4.5 0 109 0 4.5 4.5 0 00-9 0z" />
              </svg>
              <span>{currentPost.commentsCount || 0} Comments</span>
            </div>
          </div>

          <CommentsSection postId={currentPost._id} />
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📝</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Post not found</h3>
        </div>
      )}
    </div>
  );
};

export default PostDetail;