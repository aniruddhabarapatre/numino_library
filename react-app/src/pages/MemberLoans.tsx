import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/gateway";
import LoanList from "../components/LoanList";
import { Typography } from "@mui/material";

export default function MemberLoans() {
  const { memberId } = useParams();
  const [loans, setLoans] = useState<any[]>([]);

  useEffect(() => {
    api.get(`/loans/${memberId}`)
      .then(res => setLoans(res.data.loans || []))
      .catch(console.error);
  }, [memberId]);

  return (
    <div style={{ padding: 24 }}>
      <Typography variant="h4">Active Loans</Typography>
      <LoanList loans={loans} />
    </div>
  );
}
