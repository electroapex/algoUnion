import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    basepath: "/admin",
    scrollRestoration: true,
    defaultPreload: false,
  });

  return router;
};
