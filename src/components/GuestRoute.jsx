import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const GuestRoute = ({ children }) => {
  const { userInfo } = useSelector((state) => state.auth);

  if (userInfo) {
    const redirectTo = userInfo.user?.role === 'admin' ? '/admin' : '/';
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default GuestRoute;
