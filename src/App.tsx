import { router } from "./router";
import "./App.css";
import { RouterProvider } from "react-router-dom";
import { ToastProvider } from "./components/common/NotificationToast";

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
