/**
 * Redux Store Configuration
 * با استخدام Redux Toolkit + Redux Persist للتخزين Offline
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";

// Import slices
import authReducer from "./slices/authSlice";
import formReducer from "./slices/formSlice";
import parentReducer from "./slices/parentSlice";

// Import parent app slices
import invitationsReducer from "./slices/invitationsSlice";
import notificationsReducer from "./slices/notificationsSlice";
import paymentsReducer from "./slices/paymentsSlice";
import programsReducer from "./slices/programsSlice";
import progressReducer from "./slices/progressSlice";
import ratingsReducer from "./slices/ratingsSlice";
import requestsReducer from "./slices/requestsSlice";

// Combine all reducers
const rootReducer = combineReducers({
  auth: authReducer,
  form: formReducer,
  parent: parentReducer,
  // Parent app slices
  requests: requestsReducer,
  payments: paymentsReducer,
  progress: progressReducer,
  ratings: ratingsReducer,
  invitations: invitationsReducer,
  notifications: notificationsReducer,
  programs: programsReducer,
});

// Redux Persist Configuration
const persistConfig = {
  key: "root",
  version: 1,
  storage: AsyncStorage,
  whitelist: ["auth"], // Only persist auth
  blacklist: ["form"], // Don't persist form (temporary data)
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure Store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== "production",
});

export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
