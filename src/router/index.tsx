import ErrorPage from "@/pages/ErrorPage";
import TestPage from "@/pages/TestPage";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <ErrorPage />,
    children: [
      {
        path: "test",
        element: <TestPage />,
      },
    ],
  },
]);
