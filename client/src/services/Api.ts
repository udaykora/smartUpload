import axios from "axios";

const API_BASE = "https://api-sz4xxw6goq-uc.a.run.app";

const getToken = () => localStorage.getItem("token");

export const portalApi = {
  getUser() {
    return axios.get(`${API_BASE}/user`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  },

  getUserId() {
    return axios.get(`${API_BASE}/userid`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  },

  getFiles(userId: string, tabId: string, region: string) {
    return axios.get(`${API_BASE}/files`, {
      params: { TabId: tabId, UserId: userId, Region: region },
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  },

  createTab(tabName: string) {
    return axios.post(
      `${API_BASE}/tabs`,
      { tabName },
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );
  },

  updateTab(tabId: string, newTabName: string) {
    return axios.put(
      `${API_BASE}/edittab/${tabId}`,
      { tabName: newTabName },
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );
  },

  saveFileMetadata(
    userId: string,
    tabId: string,
    originalName: string,
    storagePath: string
  ) {
    return axios.post(
      `${API_BASE}/save-file-metadata`,
      { userId, tabId, originalName, storagePath },
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );
  },

  
  getSignedReadUrl(storagePath: string, region: string) {
    return axios.get(`${API_BASE}/get-signed-read-url`, {
      params: { storagePath, region },
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  },

  logout() {
    localStorage.removeItem("token");
    return axios.get(`${API_BASE}/logout`);
  },

  deleteFile(storagePath: string, region: string) {
    return axios.delete(`${API_BASE}/delete/`, {
      params: { storagePath, Region: region },
      headers: { Authorization: `Bearer ${getToken()}` },
    });
  },

  saveRegion(region: string) {
    return axios.post(
      `${API_BASE}/save-region`,
      { region },
      { headers: { Authorization: `Bearer ${getToken()}` } }
    );
  },

  googleLogin() {
    window.open(`${API_BASE}/auth/google`, "_self");
  },

  microsoftLogin() {
    window.open(`${API_BASE}/auth/microsoft`, "_self");
  },

  yahooLogin() {
    window.open(`${API_BASE}/auth/yahoo`, "_self");
  },
};

export default portalApi;