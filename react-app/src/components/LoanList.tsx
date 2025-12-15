import { Card, CardContent, Typography } from "@mui/material";

export default function LoanList({ loans }: { loans: any[] }) {
  return (
    <div>
      {loans.map((loan) => (
        <Card key={loan.loan_id} sx={{ my: 2, maxWidth: 600 }}>
          <CardContent>
            <Typography variant="h6">Book: {loan.book_id}</Typography>
            <Typography>Borrowed: {loan.borrowed_at}</Typography>
            <Typography>Due: {loan.due_at}</Typography>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
