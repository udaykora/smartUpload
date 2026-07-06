import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { FileIcon } from "react-file-icon";
import {
  FolderOpenOutlined,
  DownloadOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { usePortalActions } from "../../services/Functions";
import { useDispatch } from "react-redux";
import { setIsUploadModalOpen } from "../../store/appSlice";
import { portalApi } from "../../services/Api";
import type { FileItem } from "../../store/appSlice";

const FileCard = ({
  file,
  region,
  activeTabId,
  onDelete,
}: {
  file: FileItem;
  region: string;
  activeTabId: string;
  onDelete: (storagePath: string, region: string, activeTabId: string) => void;
}) => {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  const isImage = (filename: string): boolean => {
    const ext = filename.split(".").pop()?.toLowerCase();
    return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext || "");
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    if (isImage(filename)) return null;

    return (
      <div style={{ width: 40 }}>
        <FileIcon extension={ext || ""} />
      </div>
    );
  };

  useEffect(() => {
    portalApi
      .getSignedReadUrl(file.storagePath, region)
      .then((res) => setSignedUrl(res.data.signedUrl))
      .catch((err) => console.error("getSignedReadUrl error:", err));
  }, [file.storagePath, region]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {isImage(file.originalName) ? (
        signedUrl ? (
          <img
            src={signedUrl}
            alt={file.originalName}
            className="w-full h-52 object-cover"
          />
        ) : (
          <div className="w-full h-52 bg-gray-100 animate-pulse" />
        )
      ) : (
        <div className="w-full h-28 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
          {getFileIcon(file.originalName)}
        </div>
      )}

      <div className="p-4">
        <p className="font-semibold text-gray-800 text-sm break-all leading-snug mb-3">
          {file.originalName}
        </p>

        <div className="flex gap-2">
          <a
            href={signedUrl || "#"}
            download={file.originalName}
            target="_blank"
            rel="noreferrer"
            className={`flex-1 bg-blue-500 hover:bg-blue-600 text-white text-center py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-colors ${
              !signedUrl && "opacity-50 cursor-not-allowed pointer-events-none"
            }`}
          >
            <DownloadOutlined /> Download
          </a>

          <button
            onClick={() => onDelete(file.storagePath, region, activeTabId)}
            className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <DeleteOutlined /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export const FilesSection: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.app.user);
  const files = useSelector((state: RootState) => state.app.files);
  const uploading = useSelector((state: RootState) => state.app.uploading);
  const region = useSelector((state: RootState) => state.app.region);
  const activeTabId = useSelector((state: RootState) => state.app.activeTabId);
  const isLoading = useSelector((state: RootState) => state.app.isLoading);

  const { deleteFile } = usePortalActions();

  const safeFiles = Array.isArray(files) ? files : [];

  if (!user) return null;
  if (!activeTabId) return null; // Better to check activeTabId

  return (
    <div className="flex-1 px-2 py-1 scrollbar-none">
      <div className="flex w-full justify-end gap-2 mb-5">
        <button
          onClick={() => dispatch(setIsUploadModalOpen(true))}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer flex items-center gap-1.5 transition-colors"
        >
          {uploading ? (
            <span className="animate-spin">⏳</span>
          ) : (
            <>
              <span>+</span> Upload
            </>
          )}
        </button>
      </div>

      {safeFiles.length === 0 && !isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4 text-blue-500 text-3xl">
            <FolderOpenOutlined />
          </div>
          <p className="text-gray-500 font-medium">No files yet</p>
          <p className="text-gray-400 text-sm mt-1">
            Tap Upload to add your first file
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
            {isLoading
              ? "Loading files..."
              : `${safeFiles.length} ${
                  safeFiles.length === 1 ? "File" : "Files"
                }`}
          </p>

          {safeFiles.map((file, index) => (
            <FileCard
              key={file.storagePath || index} // Better key
              file={file}
              region={region || ""}
              activeTabId={activeTabId}
              onDelete={deleteFile}
            />
          ))}
        </div>
      )}
    </div>
  );
};