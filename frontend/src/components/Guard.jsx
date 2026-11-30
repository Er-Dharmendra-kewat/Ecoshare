import { useEffect } from 'react';
import { useSession } from '../context/AuthContext';
import { useNavigate } from '../context/RouterContext';

/**
 * Route guard component <Guard role="..."> wrapping each page:
 * - If there is no session, redirect to /login.
 * - If the role does not match, redirect to /.
 */
export default function Guard({ role, children }) {
  const { session, isAuthenticated } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !session?.user) {
      navigate('/login', { replace: true });
      return;
    }

    if (role) {
      const allowedRoles = Array.isArray(role) ? role : [role];
      const userRole = session.user.role?.toLowerCase();
      const isAllowed = allowedRoles.some((r) => r.toLowerCase() === userRole);

      if (!isAllowed) {
        navigate('/', { replace: true });
      }
    }
  }, [session, isAuthenticated, role, navigate]);

  // If not authenticated, render null while redirecting
  if (!isAuthenticated || !session?.user) {
    return null;
  }

  // If role check fails, render null while redirecting
  if (role) {
    const allowedRoles = Array.isArray(role) ? role : [role];
    const userRole = session.user.role?.toLowerCase();
    const isAllowed = allowedRoles.some((r) => r.toLowerCase() === userRole);
    if (!isAllowed) {
      return null;
    }
  }

  return <>{children}</>;
}
