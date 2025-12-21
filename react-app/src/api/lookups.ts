import api from "./gateway";

export const fetchMembers = async () => {
  try {
    const res = await api.get("/members");
    return res.data;
  } catch (err) {
    console.error("Failed to fetch members", err);
    return [];
  }
};

export const fetchBooks = async () => {
  try {
    const res = await api.get("/books");
    return res.data;
  } catch (err) {
    console.error("Failed to fetch books", err);
    return [];
  }
};
