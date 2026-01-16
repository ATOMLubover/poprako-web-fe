import GuardLayout from "@/layouts/GuardLayout";
import RootLayout from "@/layouts/RootLayout";
import ErrorPage from "@/pages/ErrorPage";
import TestPage from "@/pages/TestPage";
import { checkAuth } from "@/utils/auth";
import { createBrowserRouter, redirect } from "react-router-dom";

const guardLayoutLoader = async () => {
  const auth = await checkAuth();
  if (!auth) {
    // 未登录，重定向到登录页面
    console.debug("[GuardLayout] 未登录，重定向到登录页面");

    return redirect("/login");
  }

  // 已登录，继续访问子路由
  console.debug("[GuardLayout] 已登录，继续访问子路由");

  return null;
};

export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <ErrorPage />,
    children: [
      {
        path: "test",
        element: <TestPage />,
        loader: () => {
          // 生产环境不允许使用 test 页面
          if (import.meta.env.PROD) {
            return redirect("/");
          }
        },
      },
      {
        path: "login",
        loader: () =>
          import("@/pages/loader/LoginPage.loader").then((m) =>
            m.loginPageLoader(),
          ),
        lazy: () =>
          import("@/pages/LoginPage").then((m) => ({
            element: <m.default />,
          })),
      },
      {
        id: "guard",
        path: "/",
        element: (
          <GuardLayout>
            <RootLayout />
          </GuardLayout>
        ),
        loader: guardLayoutLoader,
        children: [
          {
            path: "dashboard",
            lazy: () =>
              import("@/pages/DashboardPage").then((m) => ({
                element: <m.default />,
              })),
          },
          {
            path: "comic-panel",
            lazy: () =>
              import("@/pages/ComicPanelPage").then((m) => ({
                element: <m.default />,
              })),
          },
          {
            path: "user-panel",
            lazy: () =>
              import("@/pages/UserPanelPage").then((m) => ({
                element: <m.default />,
              })),
            children: [
              {
                id: "user-list",
                path: "list",
                lazy: () =>
                  import("@/features/user-list").then((m) => ({
                    element: <m.UserList />,
                  })),
              },
            ],
          },
          {
            path: "translator",
            lazy: () =>
              import("@/pages/TranslatorPage").then((m) => ({
                element: <m.default />,
              })),
          },
          {
            path: "symbols",
            lazy: () =>
              import("@/pages/SymbolsPage").then((m) => ({
                element: <m.default />,
              })),
          },
          {
            path: "toolbox",
            lazy: () =>
              import("@/pages/ToolboxPage").then((m) => ({
                element: <m.default />,
              })),
          },
          {
            path: "settings",
            lazy: () =>
              import("@/pages/SettingsPage").then((m) => ({
                element: <m.default />,
              })),
          },
        ],
      },
    ],
  },
]);
