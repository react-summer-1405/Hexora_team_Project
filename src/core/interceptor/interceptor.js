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

    const token = getItem('token');
    if (token && !isSignRequest(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

Api_Client.interceptors.response.use(
    (response) => response,

    (error) => {
        const errorStatus = error.response?.status;
        const token = getItem("token");
        if (errorStatus === 401 && token && error.config?.headers?.Authorization === "Bearer " + token) {
            store.dispatch(logout());
        }

        reportError(error);

        return Promise.reject(error);
    }
);

export default Api_Client;
