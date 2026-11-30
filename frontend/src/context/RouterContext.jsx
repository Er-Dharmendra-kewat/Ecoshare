/**
 * RouterContext — thin re-export of react-router-dom primitives.
 *
 * All app files import from here instead of directly from react-router-dom.
 * That means if we ever change the routing library we only change this one file.
 */
export {
  BrowserRouter as RouterProvider,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
  Outlet,
} from "react-router-dom";

// matchPath re-export (used by AppRoutes for pattern matching)
export { matchPath } from "react-router-dom";
