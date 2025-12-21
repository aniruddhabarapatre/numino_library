import { useState } from "react";
import { Grid, Typography, Paper } from "@mui/material";
import BorrowForm from "../components/BorrowForm";
import ReturnForm from "../components/ReturnForm";
import BookList from "../components/BookList";

export default function Home() {
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [refreshBooksKey, setRefreshBooksKey] = useState(0);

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
            <BorrowForm
              onMemberSelect={setSelectedMemberId}
              onBookChange={() => setRefreshBooksKey(k => k + 1)}
            />
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
            </Typography>
            <ReturnForm
              memberId={selectedMemberId}
              onBookChange={() => setRefreshBooksKey(k => k + 1)}
            />
          </Paper>
        </Grid>

        {/* RIGHT COLUMN – BOOKS */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <BookList refreshKey={refreshBooksKey} />
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
