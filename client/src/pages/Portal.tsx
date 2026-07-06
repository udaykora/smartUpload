import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import InstallApp from "../PWA/PWAinstall";
import { Header } from "./Header";
import { MiddleContent } from "./MiddleContent";
import { CreateUserModal } from "../components/overlays/CreateUserModal";
import UploadFilesComponent from "../components/overlays/UploadFilescomponent";
import { usePortalActions } from "../services/Functions";
import RegionSelectionModal from "../components/overlays/RegionsOverlay";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../Firebase/FirebaseConfig";
import type { FileItem } from "../store/appSlice";
import {
  addTab,
  updateTabName,
  addFileToTabCache,
  removeFileFromTabCache,
} from "../store/appSlice";

export function Portal() {
  const dispatch = useDispatch();

  const isUploadModalOpen = useSelector((state: RootState) => state.app.isUploadModalOpen);
  const showregionoverlay = useSelector((state: RootState) => state.app.regionPopup);
  const userId = useSelector((state: RootState) => state.app.userId);
  const users = useSelector((state: RootState) => state.app.users);
  const user = useSelector((state: RootState) => state.app.user);
  
  console.log(user)

  const { getUser } = usePortalActions();

  useEffect(() => {
    getUser();
  }, []);


  useEffect(() => {
    if (!user) return;
    const tabsRef = collection(db, "Users",user?.email || "", "Tabs");

    const unsubscribe = onSnapshot(tabsRef, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        console.log(change.type);
        console.log(change.doc.id);
        console.log(change.doc.data());

        if (change.type === "added") {
          dispatch(addTab({
            tabId: change.doc.id,
            tabName: change.doc.data().tabName,
          }));
        }

        if (change.type === "modified") {
          dispatch(updateTabName({
            tabId: change.doc.id,
            newName: change.doc.data().tabName,
          }));
        }


        if (change.type === "removed") {
          console.log("Tab removed: ", change.doc.data());
        }
      });
    });

    return () => unsubscribe();
  }, [user]);



  useEffect(() => {
    if (!user) return;
    if (!userId || !Object.keys(users).length) return;

    const tabs = Object.entries(users).map(([tabId, tab]) => ({
      tabId,
      tabName: tab.tabName,
    }));

  

    const unsubscribes = tabs.map((tab) => {
      const filesRef = collection(db, "Users", user?.email || "", "Tabs", tab.tabId, "Files");

      return onSnapshot(filesRef, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          const file: FileItem = {
            id: change.doc.id,
            originalName: change.doc.data().originalName ?? "",
            storagePath: change.doc.data().storagePath ?? "",
            tab: change.doc.data().tab ?? "",
          };

        
          if (change.type === "added") {
            dispatch(addFileToTabCache({
              tabId: tab.tabId,
              file,
            }));
          }

          if (change.type === "removed") {
            dispatch(removeFileFromTabCache({
              tabId: tab.tabId,
              storagePath: file.storagePath,
            }));
          }
        });
      });
    });

    return () => {
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [userId, users, dispatch,user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-white shadow-xl flex flex-col relative">
        <InstallApp />
        <Header />
        <MiddleContent />
        <CreateUserModal />
        {showregionoverlay && <RegionSelectionModal />}
        {isUploadModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-6 w-full max-w-[390px] shadow-2xl relative">
              <UploadFilesComponent />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}