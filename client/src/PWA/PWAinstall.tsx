import { useEffect, useState } from "react";

export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<any>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ios = /iphone|ipad|ipod/.test(
      window.navigator.userAgent.toLowerCase()
    );
    const isInStandaloneMode = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;

    if (ios && !isInStandaloneMode) {
      setIsIOS(true);
      setShowPopup(true);
    }

    const handler = (e: any) => {
      e.preventDefault();
      setPromptEvent(e);
      setShowPopup(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    setShowPopup(false);
  };

  if (!showPopup) return null;

  return (
    <div className="fixed bottom-5 left-0 right-0 z-50 flex justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 w-full max-w-sm">

        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-blue-200">
            <span className="text-white text-2xl">☁</span>
          </div>
          <div>
            <h4 className="font-bold text-gray-800 text-sm">
              Install SmartUpload
            </h4>
            <p className="text-gray-400 text-xs mt-0.5">
              Fast access from your home screen
            </p>
          </div>
          <button
            onClick={() => setShowPopup(false)}
            className="ml-auto text-gray-300 hover:text-gray-500 text-xl font-bold bg-transparent border-none cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* iOS instructions */}
        {isIOS && (
          <div className="bg-blue-50 rounded-xl p-3 mb-3 flex items-start gap-2">
            <span className="text-blue-500 text-lg">📲</span>
            <p className="text-xs text-blue-700 leading-relaxed">
              Tap the{" "}
              <span className="font-bold">Share</span>{" "}
              button at the bottom of Safari, then tap{" "}
              <span className="font-bold">Add to Home Screen</span>
            </p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2 mt-1">
          {!isIOS && (
            <button
              onClick={handleInstall}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 cursor-pointer"
            >
              Install Now
            </button>
          )}
          <button
            onClick={() => setShowPopup(false)}
            className={`${isIOS ? "flex-1" : "w-24"} bg-gray-100 hover:bg-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer`}
          >
            {isIOS ? "Got it" : "Later"}
          </button>
        </div>
      </div>
    </div>
  );
}