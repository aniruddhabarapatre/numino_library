import express from "express";
import cors from "cors";
import client from "./client.js";

const app = express();
app.use(cors());
app.use(express.json());


// -------------------------------------------
// Borrow Book
// -------------------------------------------
app.post("/borrow", (req, res) => {
  const { member_id, book_id, days } = req.body;

  client.BorrowBook({ member_id, book_id, days }, (err, response) => {
    if (err) {
      console.error("BorrowBook Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(response);
  });
});


// -------------------------------------------
// Return Book
// -------------------------------------------
app.post("/return", (req, res) => {
  const { loan_id } = req.body;

  client.ReturnBook({ loan_id }, (err, response) => {
    if (err) {
      console.error("ReturnBook Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(response);
  });
});


// -------------------------------------------
// Get Active Loans
// -------------------------------------------
app.get("/loans/:member_id", (req, res) => {
  const member_id = req.params.member_id;

  client.GetActiveLoans({ member_id }, (err, response) => {
    if (err) {
      console.error("GetActiveLoans Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(response);
  });
});

// -------------------------------------------
// Get Books
// -------------------------------------------
app.get("/books", (req, res) => {
  client.ListBooks({}, (err, response) => {
    if (err) {
      console.error("ListBooks Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(response.books);
  });
});



// -------------------------------------------
// Health Check
// -------------------------------------------
app.get("/health", (req, res) => {
  res.json({ status: "node-gateway-ok" });
});


// -------------------------------------------
// Start Express Server
// -------------------------------------------
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Node API Gateway running at http://localhost:${PORT}`);
});
