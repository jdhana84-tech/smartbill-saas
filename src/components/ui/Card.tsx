import React, { ReactNode } from "react";

export const Card: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden ${className}`}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div className={`px-6 py-5 border-b border-gray-100 bg-gray-50/50 ${className}`}>
      {children}
    </div>
  );
};

export const CardTitle: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <h3 className={`text-base font-semibold text-gray-900 ${className}`}>
      {children}
    </h3>
  );
};

export const CardDescription: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <p className={`text-sm text-gray-500 mt-1 ${className}`}>
      {children}
    </p>
  );
};

export const CardContent: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div className={`px-6 py-4 border-t border-gray-100 bg-gray-50/50 ${className}`}>
      {children}
    </div>
  );
};
