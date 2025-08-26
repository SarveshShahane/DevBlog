import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getPostById, updatePost } from '../app/features/postSlice';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditPost = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentPost, loading, error } = useSelector(state => state.posts);
  const [form, setForm] = useState({ title: '', content: '', tags: [], status: 'Public', files: [] });
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (id) dispatch(getPostById({ id }));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentPost) {
      setForm({
        title: currentPost.title || '',
        content: currentPost.content?.text || '',
        tags: currentPost.tags || [],
        status: currentPost.status || 'Public',
        files: [],
      });
      setTagList(currentPost.tags || []);
      setPreviewImages(currentPost.content?.images || []);
      setPreviewVideo(currentPost.content?.video || null);
    }
  }, [currentPost]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleTagAdd = e => {
    e.preventDefault();
    const tag = tagInput.trim();
    if (tag && !tagList.includes(tag) && tag.length >= 2 && tag.length <= 15) {
      setTagList([...tagList, tag]);
      setTagInput('');
    }
  };

  const handleTagRemove = tag => {
    setTagList(tagList.filter(t => t !== tag));
  };

  const handleFileChange = e => {
    const files = Array.from(e.target.files);
    setForm(prev => ({ ...prev, files }));
    setPreviewImages(files.filter(f => f.type.startsWith('image/')).map(f => URL.createObjectURL(f)));
    const video = files.find(f => f.type.startsWith('video/'));
    setPreviewVideo(video ? URL.createObjectURL(video) : null);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSuccessMsg('');
    if (!form.title.trim() || !form.content.trim() || tagList.length === 0) {
      return;
    }
    const content = {
      text: form.content,
      images: previewImages,
      video: previewVideo,
    };
    const postData = {
      title: form.title,
      content,
      tags: tagList,
      status: form.status,
      files: form.files,
    };
    const result = await dispatch(updatePost({ id, postData }));
    if (!result.error) {
      setSuccessMsg('Post updated successfully!');
      setTimeout(() => navigate(`/post/${id}`), 1200);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">Edit Post</h1>
      {loading && <div className="text-center py-8 text-blue-500">Loading post...</div>}
      {error && <div className="text-center py-8 text-red-500">{error}</div>}
      {successMsg && <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-4">{successMsg}</div>}
      {!loading && !error && (
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              minLength={5}
              maxLength={100}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              minLength={10}
              maxLength={800}
              rows={6}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {tagList.map(tag => (
                <span key={tag} className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-1">
                  #{tag}
                  <button type="button" onClick={() => handleTagRemove(tag)} className="ml-1 text-blue-500 hover:text-red-500">&times;</button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add tag"
                maxLength={15}
                onKeyDown={e => e.key === 'Enter' && handleTagAdd(e)}
              />
              <button onClick={handleTagAdd} className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-semibold hover:bg-blue-600">Add</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Public">Public</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Media (images/videos)</label>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="block mt-1"
            />
            <div className="flex gap-2 mt-2 flex-wrap">
              {previewImages && previewImages.map((src, idx) => (
                <img key={idx} src={src} alt="preview" className="h-16 w-16 object-cover rounded border" />
              ))}
              {previewVideo && (
                <video src={previewVideo} controls className="h-16 w-24 rounded border" />
              )}
            </div>
          </div>
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold shadow transition"
              disabled={loading}
            >
              Update Post
            </button>
            <Link to={`/post/${id}`} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded font-semibold shadow transition">Cancel</Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditPost;
