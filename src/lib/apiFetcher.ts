import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function fetcher(url: string) {
    return axios.get(`${API_BASE_URL}${url}`).then(res => res.data);
}