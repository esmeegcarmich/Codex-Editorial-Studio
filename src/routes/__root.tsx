import "../app.css";
import * as React from "react";
import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "description", content: "We guide authors from manuscript to polished book. Manuscript aggregation, codex development, substantive editing, proofreading, and strategic planning." },
    ],
    links: [],
  }),
  component: () => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="scroll-smooth">
        <Outlet />
        <Scripts />
      </body>
    </html>
  ),
});