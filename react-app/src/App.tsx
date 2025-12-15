import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import MemberLoans from "./pages/MemberLoans";
import Layout from "./components/Layout";

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/loans/:memberId" element={<MemberLoans />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
