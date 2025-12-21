import { useEffect, useState } from "react";
import api from "../api/gateway";
import { fetchBooks, fetchMembers } from "../api/lookups";
import {
  TextField,
  Button,
  MenuItem,
  Typography,
  Stack
} from "@mui/material";

export default function BorrowForm({
  onMemberSelect,
  onBookChange,
}: {
  onMemberSelect: (id: string) => void;
  onBookChange: () => void;
}) {
  const [members, setMembers] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);

  const [memberId, setMemberId] = useState("");
  const [bookId, setBookId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMembers().then(setMembers);
    fetchBooks().then(setBooks);
  }, []);

  const borrow = async () => {
    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const res = await api.post("/borrow", {
        member_id: memberId,
        book_id: bookId,
        days: 14,
      });

      setMessage(res.data.message);
      onBookChange(); 
    } catch {
      setError(true);
      setMessage("Failed to borrow book");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={2}>
      {(members.length === 0 || books.length === 0) && (
        <Typography color="text.secondary">
          No members or books available for borrowing.
        </Typography>
      )}

      <TextField
        select
        label="Member"
        value={memberId}
        onChange={(e) => {
          setMemberId(e.target.value);
          onMemberSelect(e.target.value);
        }}
        fullWidth
      >
        {members.map((m) => (
          <MenuItem key={m.id} value={m.id}>
            {m.full_name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        label="Book"
        value={bookId}
        onChange={(e) => setBookId(e.target.value)}
        fullWidth
      >
        {books.map((b) => (
          <MenuItem
            key={b.id}
            value={b.id}
            disabled={b.available_copies === 0}
          >
            {b.title}
            {b.available_copies === 0
              ? " (Out of stock)"
              : ` (${b.available_copies} available)`
            }
          </MenuItem>
        ))}
      </TextField>


      <Button
        type="button"
        variant="contained"
        disabled={loading || !memberId || !bookId}
        onClick={borrow}
      >
        {loading ? "Borrowing..." : "Borrow Book"}
      </Button>


      {message && (
        <Typography color={error ? "error" : "primary"}>
          {message}
        </Typography>
      )}
    </Stack>
  );
}
