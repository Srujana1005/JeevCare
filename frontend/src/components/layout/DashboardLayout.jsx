
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#f7f9fa]">
      <Sidebar />

      <div className="min-h-screen lg:pl-64">
        <Navbar />

        <main className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
