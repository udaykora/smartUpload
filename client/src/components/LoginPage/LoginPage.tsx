import React from "react";
import { CloudOutlined, GoogleOutlined, WindowsOutlined } from "@ant-design/icons";
import { LoginButton } from "./LoginButtons";
import Api from "../../services/Api";

interface LoginPageProps {
 
}

const LoginPage: React.FC<LoginPageProps> = () => {
  return (
    <div className="flex-1 flex flex-col justify-center px-6 pb-16 pt-10">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-200">
          <CloudOutlined className="text-white text-4xl" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
        <p className="text-gray-400 mt-2 text-sm">Sign in to access your files</p>
      </div>

      <div className="space-y-3">
        <LoginButton
          onClick={() => Api.googleLogin()}
          icon={<GoogleOutlined className="text-red-500" />}
          text="Continue with Google"
        />

        <LoginButton
          onClick={() => Api.microsoftLogin()}
          icon={<WindowsOutlined className="text-blue-500" />}
          text="Continue with Microsoft"
        />

      </div>
    </div>
  );
};

export default LoginPage;
