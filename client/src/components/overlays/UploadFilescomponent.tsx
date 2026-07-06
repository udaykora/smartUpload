import React, { useState } from "react";
import { ArrowLeftOutlined, InboxOutlined } from "@ant-design/icons";
import { Upload, Progress, message } from "antd";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../../store";
import { setIsUploadModalOpen} from "../../store/appSlice";
import axios from "axios";
import type { UploadFile, RcFile } from "antd/es/upload/interface";
  import { usePortalActions } from "../../services/Functions";

const { Dragger } = Upload;

const API_BASE = "https://api-sz4xxw6goq-uc.a.run.app";

const UploadFilesComponent: React.FC = () => {
  const dispatch = useDispatch();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const { saveFileMetadata } = usePortalActions();

  const userId = useSelector((state: RootState) => state.app.userId);
  const activeTabId = useSelector((state: RootState) => state.app.activeTabId);
  const region = useSelector((state: any) => state.app.region);


  const beforeUpload = (file: RcFile) => {
    setError("");

    if (
      file.type === "application/zip" ||
      file.type === "application/x-zip-compressed" ||
      file.name.endsWith(".zip")
    ) {
      message.error(`${file.name} is a ZIP file and not allowed`);
      return Upload.LIST_IGNORE;
    }

    if (file.size / 1024 / 1024 > 5) {
      message.error(`${file.name} exceeds 5MB limit`);
      return Upload.LIST_IGNORE;
    }

    setFileList((prev) => [
      ...prev,
      {
        uid: file.uid,
        name: file.name,
        size: file.size,
        status: "done" as const,
        percent: 0,
        originFileObj: file,
      },
    ]);

    return false;
  };

  const handleRemove = (file: UploadFile) => {
    if (uploading) return;
    setFileList((prev) => prev.filter((f) => f.uid !== file.uid));
  };

  const uploadSingleFile = async (file: UploadFile): Promise<void> => {
    const rawFile = file.originFileObj as RcFile;

    setFileList((prev) =>
      prev.map((f) =>
        f.uid === file.uid
          ? { ...f, status: "uploading" as const, percent: 0 }
          : f
      )
    );

    try {
      const { data } = await axios.get(`${API_BASE}/generate-upload-url`, {
        params: {
          fileName: rawFile.name,
          fileType: rawFile.type || "application/octet-stream",
          userId,
          tabId: activeTabId,
          region,
        },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        withCredentials: true,
      });



      try {
        await axios.put(data.signedUrl, rawFile, {
          headers: {
            "Content-Type": rawFile.type || "application/octet-stream",
          },
          onUploadProgress: (progressEvent) => {
            const percent = Math.round(
              (progressEvent.loaded * 100) / (progressEvent.total || 1)
            );
            setFileList((prev) =>
              prev.map((f) =>
                f.uid === file.uid ? { ...f, percent } : f
              )
            );
          },
        });


        console.log("saveFileMetadata payload:", {
  userId: userId!,
  tabId: activeTabId!,
  originalName: data.originalName,
  storagePath: data.storagePath,
});


        await saveFileMetadata(
  userId!,
  activeTabId!,
  data.originalName,
  data.storagePath
);
      } catch (putErr: any) {

        throw putErr;
      }

      setFileList((prev) =>
        prev.map((f) =>
          f.uid === file.uid
            ? { ...f, status: "done" as const, percent: 100 }
            : f
        )
      );

      

    } catch (err: any) {


      setFileList((prev) =>
        prev.map((f) =>
          f.uid === file.uid
            ? { ...f, status: "error" as const }
            : f
        )
      );
      throw err;
    }
  };

  const handleUpload = async () => {
    if (fileList.length === 0) {
      setError("Please select at least one file");
      return;
    }

    if (!userId || !activeTabId) {
      setError("User session not found. Please login again.");
      return;
    }

    setUploading(true);
    setError("");

    const pendingFiles = fileList.filter(
      (f) => f.percent !== 100 && f.status !== "error"
    );

    let successCount = 0;
    let failCount = 0;

    await Promise.allSettled(
      pendingFiles.map(async (file) => {
        try {
          await uploadSingleFile(file);
          successCount++;
        } catch {
          failCount++;
        }
      })
    );

    setUploading(false);

    if (successCount > 0) {
      message.success(`${successCount} file(s) uploaded successfully!`);
    }

    if (failCount > 0) {
      message.error(`${failCount} file(s) failed`);
    }

    if (failCount === 0) {
      setFileList([]);
      dispatch(setIsUploadModalOpen(false));
    }
  };

  const allSuccess =
    fileList.length > 0 && fileList.every((f) => f.percent === 100);
  const hasError = fileList.some((f) => f.status === "error");

  return (
    <div className="flex flex-col w-full h-full max-h-[85vh] overflow-y-auto pr-1">

      <div className="mb-4">
        <button
          onClick={() => dispatch(setIsUploadModalOpen(false))}
          className="inline-flex items-center gap-1.5 text-blue-500 hover:text-blue-600 font-semibold text-sm transition-all cursor-pointer bg-transparent border-none p-0"
        >
          <ArrowLeftOutlined />
          Back to Portal
        </button>
      </div>

      <h1 className="text-3xl font-extrabold text-center mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-wide">
        Upload Files
      </h1>

      <Dragger
        name="file"
        multiple={true}
        fileList={[]}
        beforeUpload={beforeUpload}
        onRemove={handleRemove}
        disabled={uploading}
        showUploadList={false}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined style={{ color: "#3b82f6", fontSize: 48 }} />
        </p>
        <p className="ant-upload-text font-semibold text-gray-700">
          Click or drag files to upload
        </p>
        <p className="ant-upload-hint text-gray-400">
          Multiple files supported. Max 5MB each. No ZIP files.
        </p>
      </Dragger>

      {fileList.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {fileList.map((file) => (
            <div key={file.uid} className="bg-gray-50 rounded-lg px-3 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base">📄</span>
                  <p className="text-sm font-medium text-gray-700 truncate max-w-[200px]">
                    {file.name}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-gray-400">
                    {((file.size || 0) / 1024 / 1024).toFixed(2)} MB
                  </span>
                  {!uploading && (
                    <button
                      onClick={() => handleRemove(file)}
                      className="text-red-400 hover:text-red-600 font-bold bg-transparent border-none cursor-pointer text-sm"
                    >
                      ✕
                    </button>
                  )}
                  {file.percent === 100 && (
                    <span className="text-green-500 text-sm">✓</span>
                  )}
                  {file.status === "error" && (
                    <span className="text-red-500 text-sm">✗</span>
                  )}
                </div>
              </div>

              {(file.status === "uploading" || file.status === "error") && (
                <div className="mt-1">
                  <Progress
                    percent={file.percent}
                    size="small"
                    showInfo={false}
                    status={file.status === "error" ? "exception" : "active"}
                    strokeColor={{ from: "#3b82f6", to: "#6366f1" }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-500 text-center">{error}</p>
      )}

      <div className="mt-4 flex gap-2">
        {hasError && !uploading && (
          <button
            onClick={() =>
              setFileList((prev) => prev.filter((f) => f.status !== "error"))
            }
            className="w-1/3 py-3 rounded-xl font-semibold text-white bg-red-400 hover:bg-red-500 cursor-pointer transition-all"
          >
            Clear Failed
          </button>
        )}

        <button
          onClick={handleUpload}
          disabled={fileList.length === 0 || uploading || allSuccess}
          className={`flex-1 py-3 rounded-xl font-semibold text-white transition-all
            ${fileList.length === 0 || uploading || allSuccess
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600 cursor-pointer"
            }`}
        >
          {uploading
            ? "Uploading..."
            : allSuccess
            ? "All Uploaded ✓"
            : `Upload ${fileList.length} File${fileList.length > 1 ? "s" : ""}`}
        </button>
      </div>

    </div>
  );
};

export default UploadFilesComponent;