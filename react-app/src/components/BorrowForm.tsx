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

export default function BorrowForm() {
  const [members, setMembers] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);

  const [memberId, setMemberId] = useState("");
  const [bookId, setBookId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchMembers().then(setMembers);
    fetchBooks().then(setBooks);
  }, []);

  const borrow = async () => {
    setMessage("");
    setError(false);

    try {
      const res = await api.post("/borrow", {
        member_id: memberId,
        book_id: bookId,
        days: 14
      });

      if (!res.data.loan_id) {
        setMessage("No available copies for this book.");
        setError(true);
      } else {
        setMessage(`Book borrowed successfully. Loan ID: ${res.data.loan_id}`);
      }
    } catch {
      setMessage("Failed to borrow book.");
      setError(true);
    }
  };

  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Member"
        value={memberId}
        onChange={(e) => setMemberId(e.target.value)}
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
        variant="contained"
        disabled={!memberId || !bookId}
        onClick={borrow}
      >
        Borrow Book
      </Button>

      {message && (
        <Typography color={error ? "error" : "primary"}>
          {message}
        </Typography>
      )}
    </Stack>
  );
}
