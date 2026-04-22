import axios from "axios";

const BASE_URL = "https://api.github.com";

// Get user profile
export const getUserProfile = async (username) => {
  try {
    const response = await axios.get(`${BASE_URL}/users/${username}`);
    return response.data;
  } catch (error) {
    throw new Error("GitHub user not found");
  }
};

// Get user repositories
export const getUserRepos = async (username) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/users/${username}/repos`
    );
    return response.data;
  } catch (error) {
    throw new Error("Error fetching repositories");
  }
};