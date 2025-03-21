
import React, { useState } from "react";
import { LoginForm, SignupForm } from "@/components/auth/AuthForms";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated } = useAuth();
  
  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight animate-fade-in mb-2">
          Inventory OS
        </h1>
        <p className="text-muted-foreground animate-fade-in delay-100">
          Powerful real-time inventory management
        </p>
      </div>
      
      {isLogin ? (
        <LoginForm onToggleForm={() => setIsLogin(false)} />
      ) : (
        <SignupForm onToggleForm={() => setIsLogin(true)} />
      )}
    </div>
  );
};

export default Auth;
