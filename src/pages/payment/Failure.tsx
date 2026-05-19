import { Link } from "react-router-dom";
import { XCircle } from "lucide-react";

export default function Failure() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <XCircle className="w-20 h-20 text-red-500" />
      <h1 className="text-3xl font-bold text-gray-900">Payment Failed</h1>
      <p className="text-lg text-gray-600 max-w-md">
        We were unable to process your payment. Your account has not been charged.
      </p>
      <div className="pt-4 space-x-4">
        <Link 
          to="/plans"
          className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
        >
          Try Again
        </Link>
        <Link 
          to="/dashboard"
          className="px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-md font-medium hover:bg-gray-50 transition"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
