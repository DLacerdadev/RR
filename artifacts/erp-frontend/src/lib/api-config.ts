import { setAuthTokenGetter } from "@workspace/api-client-react";

export function getAuthHeaders() {
  const token = localStorage.getItem("erp_access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Initialize custom fetch for the API client
setAuthTokenGetter(() => {
  return localStorage.getItem("erp_access_token");
});
