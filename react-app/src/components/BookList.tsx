import { useEffect, useState } from "react";
import api from "../api/gateway";
import {
  Table, TableBody, TableCell, TableHead, TableRow, Paper, Typography
} from "@mui/material";

export default function BookList({ refreshKey }: { refreshKey: number }) {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    api.get("/books")
      .then(res => setBooks(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) {
    return <Typography>Loading books...</Typography>;
  }

  if (error) {
    return <Typography color="error">Failed to load books</Typography>;
  }

  if (books.length === 0) {
    return <Typography>No books available</Typography>;
  }

  return (
    <>
      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
        Available Books
      </Typography>

      <Paper>
        <Table size="small">

          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Genre</strong></TableCell>
              <TableCell><strong>Available</strong></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {books.map(book => (
              <TableRow key={book.id}>
                <TableCell>{book.title}</TableCell>
                <TableCell>{book.genre}</TableCell>
                <TableCell>{book.available_copies}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}
