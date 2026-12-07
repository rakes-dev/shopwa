import type { HeadersFunction, LoaderFunctionArgs, RouteObject } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";

import { authenticate } from "../shopify.server";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "s-app-nav": import("react").HTMLAttributes<HTMLElement>;
      "s-link": import("react").AnchorHTMLAttributes<HTMLAnchorElement>;
    }
  }
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export default function App() {
  const { apiKey } = useLoaderData<typeof loader>();

  return (
    <AppProvider apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/customers">Customers</s-link>
        <s-link href="/app/segments">Segments</s-link>
        <s-link href="/app/templates">Templates</s-link>
        <s-link href="/app/campaigns">Campaigns</s-link>
        <s-link href="/app/settings">Settings</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

// export const childRoutes: RouteObject[] = [
//   { index: true, file: "./app._index.tsx" },
//   { path: "customers", file: "./app.customers.tsx" },
//   { path: "segments", file: "./app.segments.tsx" },
//   { path: "templates", file: "./app.templates.tsx" },
//   { path: "campaigns", file: "./app.campaigns.tsx" },
//   { path: "settings", file: "./app.settings.tsx" },
// ];
