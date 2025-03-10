import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface User {
  _id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  websiteUrl: string;
  email: string;
  mobileNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  country: string;
  pincode: number;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface UserState {
  user: User | null;
}

const initialState: UserState = {
  user: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
