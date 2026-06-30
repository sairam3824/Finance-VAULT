import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";

export default function Layout() {
  return (
    <div className="min-h-screen bg-vault-bg text-vault-text">
      <Sidebar />
      <main className="min-w-0 px-4 pb-8 pt-24 md:ml-20 md:px-6 md:pt-6 xl:px-8">
        <Outlet />
      </main>
    </div>
  );
}
