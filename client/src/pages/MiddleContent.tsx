import { useSelector } from "react-redux";
import type { RootState } from "../store";
import LoginPage from "../components/LoginPage/LoginPage";
import { FilesSection } from "../components/MiddleContent/FilesSection";
import { TabSection } from "../components/MiddleContent/TabSection";

export const MiddleContent = () => {
  const user = useSelector((state: RootState) => state.app.user);

  return (
    <div className="flex flex-col flex-1">
      {!user && <LoginPage />}
      {user && <TabSection />}
      {user && <FilesSection />}
    </div>
  );
};