import { Link, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { JobPage } from "./pages/JobPage";

function NotFound() {
  return (
    <div className="card text-center">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <Link to="/" className="btn-primary mt-4">
        Back to home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs/:id" element={<JobPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
