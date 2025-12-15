import { useEffect, useState } from "react";
import api from "../api/gateway";
import {
  Table, TableBody, TableCell, TableHead, TableRow, Paper, Typography
} from "@mui/material";

export default function BookList() {
  const [books, setBooks] = useState<any[]>([]);

  useEffect(() => {
    api.get("/books")
      .then(res => setBooks(res.data))
      .catch(console.error);
  }, []);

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
