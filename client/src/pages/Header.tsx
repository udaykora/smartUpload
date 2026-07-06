import React from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import { setIsModalOpen } from "../store/appSlice";
import { usePortalActions } from "../services/Functions";
import { LogoutOutlined } from "@ant-design/icons";
import { Tooltip, Popconfirm } from "antd";

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.app.user);
  const region = useSelector((state:RootState)=>state.app.region)
  const { logout } = usePortalActions();

  return (
    <div className="bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center">
          <span className="text-white text-lg">☁</span>
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-none">Smart Upload</h1>
          {user && (
            <p className="text-xs text-gray-400 mt-0.5 max-w-[180px] truncate">{user.email}</p>
          )}
          {user && (
  <div>
   
    {region && (
      <p className="text-xs text-blue-400 mt-0.5">
  {region}
      </p>
    )}
  </div>
)}
        </div>
      </div>

      {user && (
        <div className="flex gap-1 items-center">
          <button
            onClick={() => dispatch(setIsModalOpen(true))}
            className="mr-1 bg-emerald-500 text-white px-3 py-2 rounded-xl text-sm font-medium cursor-pointer"
          >
            Create User
          </button>

          <Tooltip title="Sign Out">
            <Popconfirm
              title="Sign out"
              description="Are you sure you want to sign out?"
              onConfirm={logout}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <button className="ml-1 hover:bg-red-100 text-red-500 p-2 rounded-xl transition-colors cursor-pointer">
                <LogoutOutlined className="text-base" />
              </button>
            </Popconfirm>
          </Tooltip>
        </div>
      )}
    </div>
  );
};