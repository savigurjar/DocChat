import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

const errorMessage = (error) =>
  error.response?.data?.message || "Something went wrong. Please try again.";

export const checkAuth = createAsyncThunk("auth/check", async (_, { rejectWithValue }) => {
  try {
    const { data } = await axiosClient.get("/user/check");
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const registerUser = createAsyncThunk("auth/register", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await axiosClient.post("/user/register", userData);
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const loginUser = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await axiosClient.post("/user/login", credentials);
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

// Logging out always clears the user here, even if the token had already expired.
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await axiosClient.post("/user/logout");
  } catch (error) {
    // nothing to do: the session is gone either way
  }
  return null;
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    checking: true, // true until the first /user/check finishes
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // check
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.checking = false;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.checking = false;
        state.user = null;
        state.isAuthenticated = false;
      })

      // register + login behave the same way
      .addMatcher(
        (action) => [registerUser.pending.type, loginUser.pending.type].includes(action.type),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => [registerUser.fulfilled.type, loginUser.fulfilled.type].includes(action.type),
        (state, action) => {
          state.loading = false;
          state.user = action.payload;
          state.isAuthenticated = !!action.payload;
        }
      )
      .addMatcher(
        (action) => [registerUser.rejected.type, loginUser.rejected.type].includes(action.type),
        (state, action) => {
          state.loading = false;
          state.error = action.payload || "Something went wrong. Please try again.";
          state.user = null;
          state.isAuthenticated = false;
        }
      )

      // logout
      .addMatcher(
        (action) => action.type === logoutUser.fulfilled.type,
        (state) => {
          state.user = null;
          state.isAuthenticated = false;
          state.loading = false;
          state.error = null;
        }
      );
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
