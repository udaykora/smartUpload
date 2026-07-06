import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import { portalApi } from "../services/Api";
import {
  setUser,
  setUserId,
  setFiles,
  setIsModalOpen,
  setNewUsername,
  setUsers,
  setActiveTab,
  setActiveTabId,
  setIsLoading,
  setRegionPopup,
  setRegion,
  setTabFilesCache,
  updateTabName,
  addTab,
} from "../store/appSlice";

export const usePortalActions = () => {
  const dispatch = useDispatch();
  const newUsername = useSelector((state: RootState) => state.app.newUsername);
  const files = useSelector((state: RootState) => state.app.files);
  const tabFilesCache = useSelector((state: RootState) => state.app.tabFilesCache);
  const reduxUserId = useSelector((state: RootState) => state.app.userId);
  const region = useSelector((state: RootState) => state.app.region);

  const getFiles = useCallback(
    async (currentUserId: string, currentTabId: string, currentRegion: string, forceRefresh = false) => {
      try {
        const cachedFiles = tabFilesCache[currentTabId];
        if (!forceRefresh && cachedFiles && cachedFiles.length > 0) {
          dispatch(setFiles(cachedFiles));
          return;
        }
        dispatch(setIsLoading(true));
        const res = await portalApi.getFiles(currentUserId, currentTabId, currentRegion);
        const fetchedFiles = res.data.files || [];
        dispatch(setFiles(fetchedFiles));
        dispatch(setTabFilesCache({ tabId: currentTabId, files: fetchedFiles }));
      } catch (err) {
        console.error("getFiles error:", err);
      } finally {
        dispatch(setIsLoading(false));
      }
    },
    [dispatch, tabFilesCache]
  );

  const getUserId = async () => {
    try {
      const res = await portalApi.getUserId();
      const region = res.data.region as string;
      const fetchedUserId = res.data.userId as string;
      const tabs = res.data.tabs as Record<string, { tabName: string }>;

      dispatch(setUserId(fetchedUserId));
      dispatch(setUsers(tabs));

      const entries = Object.entries(tabs);
      if (entries.length > 0) {
        const [firstKey, firstValue] = entries[0];
        dispatch(setActiveTab(firstValue?.tabName || "Me"));
        dispatch(setActiveTabId(firstKey));

        if (!region) {
          dispatch(setRegionPopup(true));
        } else {
          dispatch(setRegion(region));
          if (fetchedUserId && firstKey) {
            await getFiles(fetchedUserId, firstKey, region);
          }
        }
      }

      return fetchedUserId;
    } catch (err) {
      console.error("getUserId error:", err);
      return null;
    }
  };

  const getUser = async () => {
    try {
      const res = await portalApi.getUser();
      if (res.data) {
        dispatch(setUser(res.data));
        await getUserId();
      }
    } catch (err) {
      console.error("getUser error:", err);
    }
  };

  const handleTabChange = async (tabname: string, tabId: string) => {
    dispatch(setFiles([]));
    dispatch(setActiveTab(tabname));
    dispatch(setActiveTabId(tabId));

    const cachedFiles = tabFilesCache[tabId];
    if (cachedFiles && cachedFiles.length > 0) {
      dispatch(setFiles(cachedFiles));
      return;
    }

    try {
      dispatch(setIsLoading(true));
      const res = await portalApi.getFiles(reduxUserId!, tabId, region!);
      const fetchedFiles = res.data.files || [];
      dispatch(setFiles(fetchedFiles));
      dispatch(setTabFilesCache({ tabId, files: fetchedFiles }));
    } catch (err) {
      console.error("handleTabChange error:", err);
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const handleUpdateTab = async (tabId: string, newName: string) => {
    try {
      await portalApi.updateTab(tabId, newName);
      dispatch(updateTabName({ tabId, newName }));
    } catch (err) {
      console.error("handleUpdateTab error:", err);
    }
  };

  const handleCreateUser = async () => {
    if (!newUsername.trim()) {
      throw new Error("Username is required");
    }
    const trimmedName = newUsername.trim();
    try {
      const res = await portalApi.createTab(trimmedName);
      dispatch(addTab({ tabId: res.data.tabId, tabName: trimmedName }));
      dispatch(setActiveTab(trimmedName));
      dispatch(setActiveTabId(res.data.tabId));
      dispatch(setIsModalOpen(false));
      dispatch(setNewUsername(""));
      dispatch(setFiles([]));
    } catch (err: unknown) {
      const error = err as { response?: { data?: string } };
      throw new Error(error.response?.data || "Failed to create tab");
    }
  };

  const googleLogin = () => portalApi.googleLogin();
  const microsoftLogin = () => portalApi.microsoftLogin();

  const logout = () => {
    portalApi.logout().then(() => {
      dispatch(setUser(null));
      dispatch(setFiles([]));
      dispatch(setUserId(null));
      dispatch(setUsers({}));
      dispatch(setActiveTab("Me"));
      dispatch(setActiveTabId(null));
    });
  };

  const deleteFile = async (storagePath: string, region: string, tabId: string) => {
    try {
      await portalApi.deleteFile(storagePath, region);
      const updatedFiles = files.filter((f) => f.storagePath !== storagePath);
      dispatch(setFiles(updatedFiles));
      if (tabId) {
        dispatch(setTabFilesCache({ tabId, files: updatedFiles }));
      }
    } catch (err) {
      console.error("deleteFile error:", err);
    }
  };

  const saveFileMetadata = async (
    userId: string,
    tabId: string,
    originalName: string,
    storagePath: string
  ) => {
    try {
      await portalApi.saveFileMetadata(userId, tabId, originalName, storagePath);
    } catch (err) {
      console.error("saveFileMetadata error:", err);
    }
  };

  return {
    getFiles,
    getUser,
    handleCreateUser,
    handleTabChange,
    handleUpdateTab,
    googleLogin,
    microsoftLogin,
    logout,
    deleteFile,
    saveFileMetadata,
  };
};