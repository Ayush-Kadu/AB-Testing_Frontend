import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL 

const authToken = localStorage.getItem('authToken');

interface User {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  websites?: string[];
  email: string;
  mobileNumber: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: number;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface UserState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: UserState = {
  user: null,
  loading: false,
  error: null,
};

// **Async thunk for updating user profile**
export const updateUserProfile = createAsyncThunk(
  "user/updateProfile",
  async (updatedUserData: Partial<User>, { rejectWithValue }) => {
    try {
      if (!updatedUserData._id) {
        throw new Error("User ID is required for updating profile");
      }

      const response = await axios.put(
        `${baseURL}/api/auth/update/profile/${updatedUserData._id}`,
        updatedUserData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || error.message || "Something went wrong"
      );
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload; // This ensures the state is updated immediately
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  }
  
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;



