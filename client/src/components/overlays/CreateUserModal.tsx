import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../../store";
import { setIsModalOpen, setNewUsername } from "../../store/appSlice";
import { usePortalActions } from "../../services/Functions";

export const CreateUserModal: React.FC = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.app.isModalOpen);
  const newUsername = useSelector((state: RootState) => state.app.newUsername);
  const { handleCreateUser } = usePortalActions();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!newUsername.trim()) {
      setError("Username is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await handleCreateUser();
      setError("");
    } catch (err: any) {
      setError(err.response?.data || "Tab already exists or failed to create");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-[360px] shadow-2xl">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Create New User</h3>
        <p className="text-gray-500 text-sm mb-4">Enter a username to add to the portal.</p>

        <input
          type="text"
          placeholder="Username"
          value={newUsername}
          onChange={(e) => {
            dispatch(setNewUsername(e.target.value));
            setError(""); // ✅ clear error on type
          }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          className={`w-full border rounded-2xl p-3 text-sm focus:outline-none transition-colors mb-1 ${
            error
              ? "border-red-400 focus:border-red-400"
              : "border-gray-200 focus:border-blue-500"
          }`}
        />

        {/* ✅ Inline error */}
        {error && (
          <p className="text-red-400 text-xs mb-3 px-1">⚠ {error}</p>
        )}

        {!error && <div className="mb-3" />}

        <div className="flex gap-3">
          <button
            onClick={() => {
              dispatch(setIsModalOpen(false));
              dispatch(setNewUsername(""));
              setError("");
            }}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`flex-1 text-white py-3 rounded-2xl text-sm font-semibold shadow-md transition-all active:scale-95 cursor-pointer ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 shadow-blue-100"
            }`}
          >
            {loading ? "Creating..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};