import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import AIInsights from "./pages/AIInsights.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Investments from "./pages/Investments.jsx";
import Transactions from "./pages/Transactions.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/investments" element={<Investments />} />
        <Route path="/insights" element={<AIInsights />} />
      </Route>
    </Routes>
  );
}
