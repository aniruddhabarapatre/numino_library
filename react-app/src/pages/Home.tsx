import { Grid, Typography, Paper } from "@mui/material";
import BorrowForm from "../components/BorrowForm";
import ReturnForm from "../components/ReturnForm";
import BookList from "../components/BookList";

export default function Home() {
  return (
    <>
      <Typography variant="h4" gutterBottom>
        Library Dashboard
      </Typography>

      <Grid container spacing={4}>
        {/* LEFT COLUMN – ACTIONS */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
            </Typography>
            <BorrowForm />
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
            </Typography>
            <ReturnForm />
          </Paper>
        </Grid>

        {/* RIGHT COLUMN – BOOKS */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <BookList />
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
