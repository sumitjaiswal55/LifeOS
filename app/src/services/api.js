import AsyncStorage from "@react-native-async-storage/async-storage";

// Replace with your live backend URL or your laptop's Wi-Fi IPv4 address for Expo Go
// Android Emulator: "http://10.0.2.2:5000/api/v1"
// Physical Phone (same Wi-Fi): "http://192.168.1.XX:5000/api/v1"
const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://10.0.2.2:5000/api/v1"
).replace(/\/$/, "");

const TOKEN_KEY = "lifeos-access-token";

let accessToken = null;
let refreshPromise = null;

export async function loadAccessToken() {
  if (accessToken) return accessToken;
  try {
    const stored = await AsyncStorage.getItem(TOKEN_KEY);
    if (stored) accessToken = stored;
    return accessToken;
  } catch {
    return null;
  }
}

export async function setAccessToken(token) {
  accessToken = token;
  try {
    if (token) {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors silently
  }
}

export async function clearAccessToken() {
  accessToken = null;
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors silently
  }
}

export function normalizeCapture(record) {
  if (!record) return record;
  return { ...record, id: record._id ?? record.id };
}

export function normalizeResource(record) {
  if (!record) return record;
  return { ...record, id: record._id ?? record.id };
}

async function readResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    let message = body?.message || "The request could not be completed.";
    if (response.status === 401)
      message = body?.message || "Your session is expired or invalid.";
    if (response.status === 403)
      message = body?.message || "You are not allowed to perform this action.";
    if (response.status === 429) {
      message =
        body?.message || "Too many requests. Please wait and try again.";
    }
    const error = new Error(message);
    error.status = response.status;
    error.details = body?.errors;
    throw error;
  }

  return body;
}

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then(readResponse)
      .then(async (body) => {
        await setAccessToken(body.data.accessToken);
        return body.data;
      })
      .catch(async (error) => {
        await clearAccessToken();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

async function request(path, options = {}, retry = true) {
  // Ensure token is loaded from AsyncStorage on first request after app restart
  if (!accessToken) {
    await loadAccessToken();
  }

  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to reach the server. Check your connection.");
  }

  if (response.status === 401 && retry && !path.startsWith("/auth/")) {
    try {
      await refreshSession();
      return request(path, options, false);
    } catch {
      throw new Error("Your session has expired. Please log in again.");
    }
  }

  return readResponse(response);
}

export const api = {
  get: (path) => request(path, { method: "GET" }),
  post: (path, body) =>
    request(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  patch: (path, body) =>
    request(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  delete: (path) => request(path, { method: "DELETE" }),
};

export async function refreshAccessSession() {
  return refreshSession();
}