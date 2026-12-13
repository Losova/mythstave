import { useCallback, useEffect, useState } from "react";

function readRoute() {
  if (typeof window === "undefined") {
    return "main";
  }
  const { pathname, hash } = window.location;
  if (pathname === "/admin" || hash === "#/admin") {
    return "admin";
  }
  return "main";
}

export function useRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const navigate = useCallback((path) => {
    window.history.pushState(
      {},
      "",
      import.meta.env.BASE_URL + (path === "/admin" ? "#/admin" : ""),
    );
    setRoute(readRoute());
  }, []);

  return { route, navigate };
}
