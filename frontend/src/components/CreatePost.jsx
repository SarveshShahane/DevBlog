import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost } from '../app/features/postSlice';

const initialState = {
  title: '',
  content: '',
  tags: '',
  status: 'Public',
  files: [],
};

const CreatePost = () => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector(state => state.posts);
  const [form, setForm] = useState(initialState);
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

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
      images: [],
      video: null,
    };
    if (form.files && form.files.length > 0) {
      const imageFiles = form.files.filter(f => f.type.startsWith('image/'));
      const videoFiles = form.files.filter(f => f.type.startsWith('video/'));
      if (imageFiles.length > 0) content.images = imageFiles.map(f => f.name);
      if (videoFiles.length > 0) content.video = videoFiles[0].name;
    }
    const postData = {
      title: form.title,
      content,
      tags: tagList,
      status: form.status,
      files: form.files,
    };
    const result = await dispatch(createPost(postData));
    if (result.payload && result.payload.success) {
      setSuccessMsg('Post created successfully!');
      setForm(initialState);
      setTagList([]);
      setPreviewImages([]);
      setPreviewVideo(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white shadow rounded p-6 mt-8">
      <h2 className="text-2xl font-bold mb-4">Create New Post</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block font-semibold mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
            minLength={5}
            maxLength={100}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">Content</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2 min-h-[120px]"
            minLength={10}
            maxLength={800}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">Tags</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              className="border rounded px-2 py-1 flex-1"
              placeholder="Add tag (2-15 chars)"
              maxLength={15}
            />
            <button
              onClick={handleTagAdd}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-semibold"
              type="button"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tagList.map(tag => (
              <span key={tag} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium flex items-center">
                #{tag}
                <button type="button" className="ml-1 text-red-500" onClick={() => handleTagRemove(tag)}>&times;</button>
              </span>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="border rounded px-3 py-2"
            required
          >
            <option value="Public">Public</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">Images / Video</label>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileChange}
            className="block"
          />
          <div className="flex gap-2 mt-2 flex-wrap">
            {previewImages.map((src, idx) => (
              <img key={idx} src={src} alt="preview" className="w-20 h-20 object-cover rounded border" />
            ))}
            {previewVideo && (
              <video src={previewVideo} controls className="w-32 h-20 rounded border" />
            )}
          </div>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded font-semibold mt-2 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Posting...' : 'Create Post'}
        </button>
        {error && <div className="text-red-500 text-sm mt-2">{error.message || error}</div>}
        {successMsg && <div className="text-green-600 text-sm mt-2">{successMsg}</div>}
      </form>
    </div>
  );
};

export default CreatePost;