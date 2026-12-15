
import { Link } from "react-router-dom";
import { HeartPulse } from "lucide-react";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f9fa] px-5">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          <HeartPulse size={30} />
        </div>

        <p className="mt-8 text-6xl font-bold tracking-tight text-slate-900">
          404
        </p>

        <h1 className="mt-4 text-xl font-semibold text-slate-800">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
