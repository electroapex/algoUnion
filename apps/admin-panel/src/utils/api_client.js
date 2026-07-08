import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://api.algounion.com/v1";
const API_KEY = import.meta.env.VITE_API_KEY || "placeholder_api_key";

// Intercept all requests to inject JWT
axios.interceptors.request.use((config) => {
  const data = localStorage.getItem("au-admin-session");
  if (data) {
    try {
      const session = JSON.parse(data);
      if (session?.token) {
        config.headers["Authorization"] = `Bearer ${session.token}`;
      }
    } catch (e) {
      // ignore
    }
  }
  return config;
});

/**
 * Constructs the full URL endpoint for a relative route.
 * @param {string} route Relative route path.
 * @returns {string} Fully qualified URL.
 */
export const createApiRoute = (route = "") => {
  return `${BASE_URL.replace(/\/+$/, "")}/${route.replace(/^\/+/, "")}`;
};

export const axiosHeadersConfig = {
  headers: {
    "Content-Type": "application/json",
    "x-api-key": API_KEY,
  },
  timeout: 15000,
  withCredentials: true,
};

/**
 * Sends an Axios GET request and returns a Promise.
 * @param {string} route API endpoint route.
 * @param {Object} [params={}] URL query parameters.
 * @returns {Promise<any>}
 */
export const createAxiosGetRequest = (route, params = {}) => {
  return axios
    .get(createApiRoute(route), {
      params,
      ...axiosHeadersConfig,
    })
    .then((res) => {
      if (res.status !== 200) {
        throw new Error("Server Error");
      }
      return res.data;
    });
};

/**
 * Sends an Axios POST request and returns a Promise.
 * @param {string} route API endpoint route.
 * @param {Object} [data={}] JSON payload.
 * @returns {Promise<any>}
 */
export const createAxiosPostRequest = (route, data = {}) => {
  return axios
    .post(createApiRoute(route), data, axiosHeadersConfig)
    .then((res) => {
      if (res.status !== 200 && res.status !== 201) {
        throw new Error("Server Error");
      }
      return res.data;
    });
};

/**
 * Sends an Axios PUT request and returns a Promise.
 * @param {string} route API endpoint route.
 * @param {Object} [data={}] JSON payload.
 * @returns {Promise<any>}
 */
export const createAxiosPutRequest = (route, data = {}) => {
  return axios
    .put(createApiRoute(route), data, axiosHeadersConfig)
    .then((res) => {
      if (res.status !== 200) {
        throw new Error("Server Error");
      }
      return res.data;
    });
};

/**
 * Sends an Axios PATCH request and returns a Promise.
 * @param {string} route API endpoint route.
 * @param {Object} [data={}] JSON payload.
 * @returns {Promise<any>}
 */
export const createAxiosPatchRequest = (route, data = {}) => {
  return axios
    .patch(createApiRoute(route), data, axiosHeadersConfig)
    .then((res) => {
      if (res.status !== 200) {
        throw new Error("Server Error");
      }
      return res.data;
    });
};

/**
 * Sends an Axios DELETE request and returns a Promise.
 * @param {string} route API endpoint route.
 * @returns {Promise<any>}
 */
export const createAxiosDeleteRequest = (route) => {
  return axios.delete(createApiRoute(route), axiosHeadersConfig).then((res) => {
    if (res.status !== 200 && res.status !== 204) {
      throw new Error("Server Error");
    }
    return res.data;
  });
};

/**
 * Sends an Axios multipart POST request and returns a Promise.
 * @param {string} route API endpoint route.
 * @param {Object} [params={}] Multipart payload fields.
 * @returns {Promise<any>}
 */
export const createAxiosMultipartPostRequest = (route, params = {}) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(params)) {
    formData.append(key, value);
  }
  return axios
    .post(createApiRoute(route), formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        "x-api-key": API_KEY,
      },
      timeout: 30000,
      withCredentials: true,
    })
    .then((res) => {
      if (res.status !== 200 && res.status !== 201) {
        throw new Error("Server Error");
      }
      return res.data;
    });
};
