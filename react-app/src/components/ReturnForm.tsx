import { useEffect, useState } from "react";
import api from "../api/gateway";
import {
  TextField,
  Button,
  MenuItem,
  Typography,
  Stack
} from "@mui/material";

const getLoanId = (loan: any): string => {
  return (
    loan.id ||
    loan.loan_id ||
    loan.borrow_id ||
    ""
  );
};

export default function ReturnForm({
    memberId,
    onBookChange,
  }: {
    memberId: string;
    onBookChange: () => void;
  }) {

  const [loans, setLoans] = useState<any[]>([]);
  const [loanId, setLoanId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!memberId) return;

    setLoanId("");
    fetchLoans();
  }, [memberId]);

  const handleReturn = async () => {
    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const res = await api.post("/return", { loan_id: loanId });
      setMessage(res.data.message);

      await fetchLoans();   // refresh list
      setLoanId("");        // reset selection
      onBookChange();
    } catch {
      setError(true);
      setMessage("Failed to return book");
    } finally {
      setLoading(false);
    }
  };

  const fetchLoans = async () => {
    try {
      const res = await api.get(`/loans/${memberId}`);
      const data = res.data;

      if (Array.isArray(data)) {
        setLoans(data);
      } else if (Array.isArray(data.loans)) {
        setLoans(data.loans);
      } else {
        setLoans([]);
      }
    } catch {
      setLoans([]);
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
        {loans
        .filter((l) => getLoanId(l))
        .map((l) => {
          const loanIdValue = getLoanId(l);

          return (
            <MenuItem key={loanIdValue} value={loanIdValue}>
              Loan {loanIdValue.slice(0, 8)} — Due{" "}
              {new Date(l.due_at).toLocaleDateString()}
            </MenuItem>
          );
        })}
      </TextField>

      <Button
        type="button"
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
