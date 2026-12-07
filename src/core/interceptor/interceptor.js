import axios from "axios";
import { store } from "../../app/store/store";
import { logout } from "../../Components/features/auth/authSlice";
import { getItem } from "../localStorage/localStorage";

const baseURL = import.meta.env.VITE_BASE_URL;

const Api_Client = axios.create({
    baseURL: baseURL,
    timeout: 200000,
});

const isSignRequest = (url = "") => /^\/?Sign\//i.test(url);

const buildCurl = (error) => {
    const { method = "get", baseURL = "", url = "" } = error.config ?? {};
    const path = url.split(/[?#]/, 1)[0];

    return `curl -X ${method.toUpperCase()} '${baseURL}${path}'`;
};

const reportError = (error) => {
    const url = error.config?.url ?? "";

    if (isSignRequest(url) || url.includes("errorHandeling/createError")) return;

    if (error.response?.status === 401 || axios.isCancel(error)) return;

    const status = error.response?.status;

    axios
        .post(`${baseURL}/v2/errorHandeling/createError`, {
            phoneNumber: "",
            curl: buildCurl(error),
            description: status ? "HTTP " + status : (error.code || "Network error"),
        })
        .catch(() => { });
};

Api_Client.interceptors.request.use((config) => {
  const token = getItem("token");

  config.headers = config.headers || {};

  if (token && !isSignRequest(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (!isSignRequest(config.url)) {
    delete config.headers.Authorization;
  }

  console.log("API Request:", config.url);
  console.log("Token exists:", Boolean(token));

  return config;
});

Api_Client.interceptors.response.use(
  (response) => response,

  (error) => {
    const errorStatus = error.response?.status;

    if (errorStatus === 401) {
      console.log("401 ERROR");
      console.log("Current Token:", getItem("token"));
      console.log("Request URL:", error.config?.url);
      console.log(
        "Request Authorization:",
        error.config?.headers?.Authorization
      );
    }

    reportError(error);

    return Promise.reject(error);
  }
);

export default Api_Client;
