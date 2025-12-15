import api from "./gateway";

export const fetchMembers = async () => {
  const res = await api.get("/members");
  return res.data;
};

export const fetchBooks = async () => {
  const res = await api.get("/books");
  return res.data;
};
