import { configureStore } from "@reduxjs/toolkit";
import authReducer from './features/authSlice.js';
import postReducer from './features/postSlice.js';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postReducer,
  },
});
