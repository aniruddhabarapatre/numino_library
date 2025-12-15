import { useState } from "react";
import api from "../api/gateway";
import { TextField, Button, Card, CardContent, Typography } from "@mui/material";

export default function ReturnForm() {
  const [loanId, setLoanId] = useState("");

  const returnBook = async () => {
    try {
      const res = await api.post("/return", { loan_id: loanId });
      alert(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  return (
    <Card sx={{ maxWidth: 500, mb: 3 }}>
      <CardContent>
        <Typography variant="h6">Return a Book</Typography>

        <TextField
          label="Loan ID"
          fullWidth
          sx={{ mt: 2 }}
          value={loanId}
          onChange={(e) => setLoanId(e.target.value)}
        />

        <Button variant="contained" sx={{ mt: 2 }} onClick={returnBook}>
          Return Book
        </Button>
      </CardContent>
    </Card>
  );
}
