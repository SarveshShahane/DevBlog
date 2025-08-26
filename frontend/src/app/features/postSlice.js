import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = "http://localhost:2000";

export const getAllPosts = createAsyncThunk(
  "posts/getAll",
  async ({ page = 1, limit = 1, tag, search }, { rejectWithValue }) => {
    try {
      const response = await axios.get("/posts/", {
        params: {
          page: page,
          limit: limit,
          ...(tag && { tag }),
          ...(search && { search }),
        },
      });
      return response.data
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getPostsByAuthor = createAsyncThunk(
  'posts/author',
  async({ authorId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/author/${authorId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getPostsByTag = createAsyncThunk(
  'posts/tag',
  async({ tag, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/tag/${tag}`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getPostById = createAsyncThunk(
  'posts/getById',
  async({ id }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/create',
  async(postData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('title', postData.title);
      formData.append('content', JSON.stringify(postData.content));
      formData.append('tags', JSON.stringify(postData.tags));
      formData.append('status', postData.status);
      if (postData.files && postData.files.length > 0) {
        postData.files.forEach(file => {
          if (file.type.startsWith('image/')) {
            formData.append('files', file);
          } else if (file.type.startsWith('video/')) {
            formData.append('files', file);
          }
        });
      }
      const response = await axios.post('/posts/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const updatePost = createAsyncThunk(
  'posts/update',
  async({ id, postData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      
      if (postData.title) formData.append('title', postData.title);
      if (postData.content) formData.append('content', JSON.stringify(postData.content));
      if (postData.tags) formData.append('tags', JSON.stringify(postData.tags));
      if (postData.status) formData.append('status', postData.status);
      
      if (postData.files && postData.files.length > 0) {
        postData.files.forEach(file => {
          formData.append('files', file);
        });
      }
      
      const response = await axios.put(`/posts/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/delete',
  async({ id }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`/posts/${id}`);
      return { ...response.data, deletedId: id };
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const toggleLikePost = createAsyncThunk(
  'posts/toggleLike',
  async({ id }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/posts/${id}/like`);
      return { ...response.data, postId: id };
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const addComment = createAsyncThunk(
  'posts/addComment',
  async({ id, text }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/posts/${id}/comments`, { text });
      return { ...response.data, postId: id };
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getPostComments = createAsyncThunk(
  'posts/getComments',
  async({ id, page = 1, limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/${id}/comments`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const initialState = {
  posts: [],
  currentPost: null,
  comments: [],
  loading: false,
  error: null,
  pagination: null,
  likeLoading: false,
  commentLoading: false,
};

const postSlice=createSlice({
    name:'posts',
    initialState:initialState,
    reducers:{
        resetPosts: (state) => {
            state.posts = [];
            state.currentPost = null;
            state.comments = [];
            state.pagination = null;
            state.loading = false;
            state.error = null;
        },
        clearCurrentPost: (state) => {
            state.currentPost = null;
        },
        clearComments: (state) => {
            state.comments = [];
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllPosts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllPosts.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(getAllPosts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch posts';
            })
            
            .addCase(getPostsByAuthor.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPostsByAuthor.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(getPostsByAuthor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch author posts';
            })
            
            .addCase(getPostsByTag.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPostsByTag.fulfilled, (state, action) => {
                state.loading = false;
                state.posts = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(getPostsByTag.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch posts by tag';
            })
            
            .addCase(getPostById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPostById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentPost = action.payload.data;
            })
            .addCase(getPostById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch post';
            })
            
            .addCase(createPost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.loading = false;
                state.posts.unshift(action.payload.data);
            })
            .addCase(createPost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to create post';
            })
            
            .addCase(updatePost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updatePost.fulfilled, (state, action) => {
                state.loading = false;
                const updatedPost = action.payload.data;
                const index = state.posts.findIndex(post => post._id === updatedPost._id);
                if (index !== -1) {
                    state.posts[index] = updatedPost;
                }
                if (state.currentPost && state.currentPost._id === updatedPost._id) {
                    state.currentPost = updatedPost;
                }
            })
            .addCase(updatePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to update post';
            })
            
            .addCase(deletePost.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deletePost.fulfilled, (state, action) => {
                state.loading = false;
                const deletedId = action.payload.deletedId;
                state.posts = state.posts.filter(post => post._id !== deletedId);
                if (state.currentPost && state.currentPost._id === deletedId) {
                    state.currentPost = null;
                }
            })
            .addCase(deletePost.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to delete post';
            })
            
            .addCase(toggleLikePost.pending, (state) => {
                state.likeLoading = true;
            })
            .addCase(toggleLikePost.fulfilled, (state, action) => {
                state.likeLoading = false;
                const { postId, data } = action.payload;
                
                const postIndex = state.posts.findIndex(post => post._id === postId);
                if (postIndex !== -1) {
                    state.posts[postIndex].likesCount = data.likesCount;
                }
                
                if (state.currentPost && state.currentPost._id === postId) {
                    state.currentPost.likesCount = data.likesCount;
                }
            })
            .addCase(toggleLikePost.rejected, (state, action) => {
                state.likeLoading = false;
                state.error = action.payload?.message || 'Failed to toggle like';
            })
            
            .addCase(addComment.pending, (state) => {
                state.commentLoading = true;
                state.error = null;
            })
            .addCase(addComment.fulfilled, (state, action) => {
                state.commentLoading = false;
                const { postId, data } = action.payload;
                
                state.comments.unshift(data);
                
                const postIndex = state.posts.findIndex(post => post._id === postId);
                if (postIndex !== -1) {
                    state.posts[postIndex].commentsCount += 1;
                }
                
                if (state.currentPost && state.currentPost._id === postId) {
                    state.currentPost.commentsCount += 1;
                }
            })
            .addCase(addComment.rejected, (state, action) => {
                state.commentLoading = false;
                state.error = action.payload?.message || 'Failed to add comment';
            })
            
            .addCase(getPostComments.pending, (state) => {
                state.commentLoading = true;
                state.error = null;
            })
            .addCase(getPostComments.fulfilled, (state, action) => {
                state.commentLoading = false;
                state.comments = action.payload.data;
            })
            .addCase(getPostComments.rejected, (state, action) => {
                state.commentLoading = false;
                state.error = action.payload?.message || 'Failed to fetch comments';
            });
    }
})

export const { resetPosts, clearCurrentPost, clearComments } = postSlice.actions;

export default postSlice.reducer;
