import React, { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { usePortalActions } from "../../services/Functions";

export const TabSection: React.FC = () => {
  const { handleTabChange, handleUpdateTab } = usePortalActions();
  const user = useSelector((state: RootState) => state.app.user);
  const users = useSelector((state: RootState) => state.app.users);
  const activeTab = useSelector((state: RootState) => state.app.activeTab);
  const activeTabId = useSelector((state: RootState) => state.app.activeTabId);

  console.log(users)

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");

  if (!user) return null;

  const handleEditClick = () => {
    setEditValue(activeTab);
    setIsEditing(true);
  };

  const handleSubmit = () => {
    if (editValue.trim()) {
      handleUpdateTab(activeTabId!, editValue.trim()); 
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") setIsEditing(false);
  };

  return (
    <div className="bg-white border-b border-gray-100 px-5 py-2.5 flex gap-5 overflow-x-auto scrollbar-none sticky top-[69px] z-10">
      {Object.entries(users).map(([tabKey, userData]) => {
        const isActive = activeTabId === tabKey;

        return (
          <div key={tabKey} className="flex items-center gap-1">
            {isActive && isEditing && activeTab !== "Me" ? (
              <>
                <input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="text-sm font-extrabold border-b-2 border-blue-500 text-blue-600 outline-none w-24 pb-1"
                />
                <button
                  onClick={handleSubmit}
                  className="text-blue-500 hover:text-blue-700 transition-colors pb-1"
                  title="Save"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleTabChange(userData.tabName, tabKey)} 
                  className={`pb-1 flex flex-col items-start border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-400 hover:text-gray-600"
                  }`}
                >
                  <span className="text-sm font-extrabold">{userData?.tabName}</span>
                  <span className="text-[10px] font-normal text-gray-300">{tabKey}</span>
                </button>

                {isActive && activeTab !== "Me" && (
                  <button
                    onClick={handleEditClick}
                    className="text-gray-400 hover:text-blue-500 transition-colors pb-1"
                    title="Rename tab"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};