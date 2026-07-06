import React from "react";
import { Button } from "antd";
import { RightOutlined } from "@ant-design/icons";

interface LoginButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  text: string;
}

export const LoginButton: React.FC<LoginButtonProps> = ({ onClick, icon, text }) => {
  return (
    <Button
      onClick={onClick}
      size="large"
      className="w-full h-14 bg-white border-2 border-gray-100 hover:border-gray-200 text-gray-700 rounded-2xl flex items-center justify-between transition-all active:scale-[0.98] shadow-sm cursor-pointer px-4"
    >
      <div className="flex items-center gap-4 w-full">
        <div className="flex items-center justify-center text-xl">
          {icon}
        </div>
        <span className="font-semibold text-gray-700 text-left flex-1">{text}</span>
      </div>
      <span className="text-gray-300 flex items-center text-xs">
        <RightOutlined />
      </span>
    </Button>
  );
};
