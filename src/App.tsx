import { router } from "./router";
import "./App.css";
import { RouterProvider } from "react-router-dom";
import { ToastProvider } from "./components/common/NotificationToast";
import { ConfirmProvider } from "./components/common/ConfirmDialog";

export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <RouterProvider router={router} />
      </ConfirmProvider>
    </ToastProvider>
  );
}
