import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function Success() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <CheckCircle className="w-20 h-20 text-green-500" />
      <h1 className="text-3xl font-bold text-gray-900">Payment Successful!</h1>
      <p className="text-lg text-gray-600 max-w-md">
        Thank you for your subscription. Your account has been upgraded and you now have access to your new features.
      </p>
      <div className="pt-4 space-x-4">
        <Link 
          to="/dashboard"
          className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
