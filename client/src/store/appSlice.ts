import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type User = {
  email: string;
  name?: string;
  photo?: string;
};

export type FileItem = {
  id: string;
  originalName: string;
  storagePath: string;
  tab: string;
};

export type TabUser = {
  createdAt?: string;
  tabName: string;
};

interface AppState {
  user: User | null;
  userId: string | null;
  files: FileItem[];
  uploading: boolean;
  isModalOpen: boolean;
  isUploadModalOpen: boolean;
  newUsername: string;
  users: Record<string, TabUser>;
  activeTab: string;
  isLoading: boolean;
  activeTabId: string | null;
  editingTabId: string | null;
  region: string | null;
  regionPopup: boolean;
  tabFilesCache: Record<string, FileItem[]>;
}

const initialState: AppState = {
  user: null,
  userId: null,
  files: [],
  uploading: false,
  isModalOpen: false,
  isUploadModalOpen: false,
  newUsername: "",
  users: {} as Record<string, TabUser>,
  activeTab: "Me",
  isLoading: false,
  activeTabId: null,
  editingTabId: null,
  region: null,
  regionPopup: false,
  tabFilesCache: {},
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
    },
    setUserId(state, action: PayloadAction<string | null>) {
      state.userId = action.payload;
    },
    setFiles(state, action: PayloadAction<FileItem[]>) {
      state.files = action.payload;
    },
    setUploading(state, action: PayloadAction<boolean>) {
      state.uploading = action.payload;
    },
    setIsModalOpen(state, action: PayloadAction<boolean>) {
      state.isModalOpen = action.payload;
    },
    setNewUsername(state, action: PayloadAction<string>) {
      state.newUsername = action.payload;
    },
    setUsers(state, action: PayloadAction<Record<string, TabUser>>) {
      state.users = action.payload;
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeTab = action.payload;
    },
    setIsUploadModalOpen(state, action: PayloadAction<boolean>) {
      state.isUploadModalOpen = action.payload;
    },
    setIsLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setActiveTabId(state, action: PayloadAction<string | null>) {
      state.activeTabId = action.payload;
    },
    addFile(state, action: PayloadAction<{ file: FileItem; tabId: string }>) {
      state.files.unshift(action.payload.file);
      const cached = state.tabFilesCache[action.payload.tabId] || [];
      state.tabFilesCache[action.payload.tabId] = [action.payload.file, ...cached];
    },
    setEditingTabId(state, action: PayloadAction<string | null>) {
      state.editingTabId = action.payload;
    },
    updateTabName(state, action: PayloadAction<{ tabId: string; newName: string }>) {
      const { tabId, newName } = action.payload;
      if (state.users[tabId]) {
        state.users[tabId].tabName = newName;
      }
    },
    setRegion(state, action: PayloadAction<string | null>) {
      state.region = action.payload;
    },
    setRegionPopup(state, action: PayloadAction<boolean>) {
      state.regionPopup = action.payload;
    },
    setTabFilesCache(
      state,
      action: PayloadAction<{ tabId: string; files: FileItem[] }>
    ) {
      state.tabFilesCache[action.payload.tabId] = action.payload.files;
    },
    clearTabFilesCache(state, action: PayloadAction<string>) {
      delete state.tabFilesCache[action.payload];
    },
    
    addTab(state, action: PayloadAction<{ tabId: string; tabName: string }>) {
      const { tabId, tabName } = action.payload;
      state.users[tabId] = { tabName };
    },

    addFileToTabCache(
      state,
      action: PayloadAction<{ tabId: string; file: FileItem }>
    ) {
      const { tabId, file } = action.payload;
      if (!state.tabFilesCache[tabId]) {
        state.tabFilesCache[tabId] = [];
      }
      const exists = state.tabFilesCache[tabId].some(
        (f) => f.storagePath === file.storagePath
      );
      if (!exists) {
        state.tabFilesCache[tabId].unshift(file);
        if (state.activeTabId === tabId) {
          state.files.unshift(file);
        }

      }
    },

    removeFileFromTabCache(
      state,
      action: PayloadAction<{ tabId: string; storagePath: string }>
    ) {
      const { tabId, storagePath } = action.payload;
      if (state.tabFilesCache[tabId]) {
        state.tabFilesCache[tabId] = state.tabFilesCache[tabId].filter(
          (f) => f.storagePath !== storagePath
        );
      }
      if (state.activeTabId === tabId) {
        state.files = state.files.filter((f) => f.storagePath !== storagePath);
      }
    },
  },
});

export const {
  setUser,
  setUserId,
  setFiles,
  setUploading,
  setIsModalOpen,
  setNewUsername,
  setUsers,
  setActiveTab,
  setIsUploadModalOpen,
  setIsLoading,
  setActiveTabId,
  addFile,
  setEditingTabId,
  updateTabName,
  setRegion,
  setRegionPopup,
  setTabFilesCache,
  clearTabFilesCache,
  addTab,
  addFileToTabCache,
  removeFileFromTabCache,
} = appSlice.actions;

export default appSlice.reducer;