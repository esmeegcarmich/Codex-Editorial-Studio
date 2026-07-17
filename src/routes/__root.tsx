import "../app.css";
import * as React from "react";
import { Outlet, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: () => (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Codex Editorial Studio — Full-Service Editorial for Independent Authors</title>
        <meta name="description" content="We guide authors from manuscript to polished book. Manuscript aggregation, codex development, substantive editing, proofreading, and strategic planning." />
      </head>
      <body className="scroll-smooth">
        <Outlet />
      </body>
    </html>
  ),
});