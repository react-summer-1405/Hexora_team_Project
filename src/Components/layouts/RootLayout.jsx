import { Outlet } from "react-router-dom";
import AIAssistant from "../ai/AIAssistant";

const RootLayout = () => {
  return (
    <>
      <Outlet />
      <AIAssistant />
    </>
  );
};

export default RootLayout;