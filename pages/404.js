import Link from "next/link";
import Navbar from "../components/Navbar";

export default function Custom404() {
  return (
    <div className="min-h-screen bg-sand">
      <Navbar />
      <div className="flex flex-col items-center justify-center text-center px-6 py-24">
        <p className="text-8xl font-serif font-bold text-tealDark mb-4">404</p>
        <h1 className="text-2xl font-serif font-bold text-ink mb-3">This page wandered off the runway</h1>
        <p className="text-secondary mb-8 max-w-sm">
          We couldn't find the page you're looking for. Maybe it got moved, or the link is a little outdated.
        </p>
        <Link href="/" className="bg-teal text-white px-6 py-3 rounded-lg font-medium hover:bg-tealDark transition">
          Back to homepage
        </Link>
      </div>
    </div>
  );
}
