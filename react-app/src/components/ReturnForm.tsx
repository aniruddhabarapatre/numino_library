import { useEffect, useState } from "react";
import api from "../api/gateway";
import {
  TextField,
  Button,
  MenuItem,
  Typography,
  Stack
} from "@mui/material";

export default function ReturnForm({ memberId }: { memberId: string }) {
  const [loans, setLoans] = useState<any[]>([]);
  const [loanId, setLoanId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!memberId) return;

    api.get(`/loans/${memberId}`)
      .then(res => setLoans(res.data))
      .catch(() => setLoans([]));
  }, [memberId]);

  const handleReturn = async () => {
    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const res = await api.post("/return", { loan_id: loanId });
      setMessage(res.data.message);
    } catch {
      setError(true);
      setMessage("Failed to return book");
    } finally {
      setLoading(false);
    }
  };

  if (!memberId) {
    return <Typography>Select a member to return books</Typography>;
  }

  if (loans.length === 0) {
    return <Typography>No active loans</Typography>;
  }

  return (
    <Stack spacing={2}>
      <TextField
        select
        label="Loan"
        value={loanId}
        onChange={(e) => setLoanId(e.target.value)}
        fullWidth
      >
        {loans.map((l) => (
          <MenuItem key={l.id} value={l.id}>
            {l.book_title} (Due {l.due_at})
          </MenuItem>
        ))}
      </TextField>

      <Button
        variant="contained"
        disabled={loading || !loanId}
        onClick={handleReturn}
      >
        {loading ? "Returning..." : "Return Book"}
      </Button>

      {message && (
        <Typography color={error ? "error" : "primary"}>
          {message}
        </Typography>
      )}
    </Stack>
  );
}
