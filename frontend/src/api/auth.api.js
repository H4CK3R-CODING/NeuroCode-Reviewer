import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * registerUser
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @returns {{ token, user }}
 */
export const registerUser = async (name, email, password) => {
  const response = await axios.post(`${BASE_URL}/auth/register`, {
    name,
    email,
    password,
  });
  return response.data;
};

/**
 * loginUser
 * @param {string} email
 * @param {string} password
 * @returns {{ token, user }}
 */
export const loginUser = async (email, password) => {
  const response = await axios.post(`${BASE_URL}/auth/login`, {
    email,
    password,
  });
  return response.data;
};