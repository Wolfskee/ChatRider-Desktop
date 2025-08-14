import { useLocation } from "react-router-dom";

export default function usePathname() {
  const location = useLocation();
  let path = location.pathname;

  if (path.startsWith("/")) {
    path = path.slice(1);
  }

  if (path === "") {
    return "Home";
  }

  return path;
}
