import GuardLayout from "@/layouts/GuardLayout";
import RootLayout from "@/layouts/RootLayout";
import ErrorPage from "@/pages/ErrorPage";
import { guardLayoutLoader } from "@/pages/loader/GuardLayout.loader";
import { userEditorLoader } from "@/pages/loader/UserEditor.loader";
import { userInvitorLoader } from "@/pages/loader/UserInvitor.loader";
import { userListLoader } from "@/pages/loader/UserList.loader";
import TestPage from "@/pages/TestPage";
import {
  createBrowserRouter,
  redirect,
  type LoaderFunctionArgs,
} from "react-router-dom";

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
            children: [
              {
                id: "comic-list",
                path: "",
                lazy: () =>
                  import("@/features/comic").then((m) => ({
                    element: <m.ComicList />,
                  })),
              },
              {
                id: "comic-creator",
                path: "creator",
                lazy: () =>
                  import("@/features/comic").then((m) => ({
                    element: <m.ComicCreator />,
                  })),
              },
              {
                id: "comic-detail",
                path: "detail/:comicId",
                loader: ({ params }) =>
                  import("@/pages/loader/ComicDetail.loader").then((m) =>
                    m.comicDetailLoader({ params } as LoaderFunctionArgs),
                  ),
                lazy: () =>
                  import("@/features/comic/components/ComicDetail").then(
                    (m) => ({
                      element: <m.default />,
                    }),
                  ),
              },
              {
                id: "comic-page-upload",
                path: "detail/:comicId/page-upload",
                lazy: () =>
                  import("@/features/comic/components/ComicPageUploader").then(
                    (m) => ({
                      element: <m.default />,
                    }),
                  ),
              },
            ],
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
                path: "",
                loader: userListLoader,
                lazy: () =>
                  import("@/features/user").then((m) => ({
                    element: <m.UserList />,
                  })),
              },
              {
                id: "user-invitor",
                path: "invitor",
                loader: userInvitorLoader,
                lazy: () =>
                  import("@/features/user").then((m) => ({
                    element: <m.UserInvitor />,
                  })),
              },
              {
                id: "user-editor",
                path: "editor/:userId",
                loader: userEditorLoader,
                lazy: () =>
                  import("@/features/user").then((m) => ({
                    element: <m.UserEditor />,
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
