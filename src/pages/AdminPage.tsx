import { Navigate } from 'react-router-dom';

/** Legacy admin page — redirects to the new ERP admin system */
const AdminPage = () => <Navigate to="/admin" replace />;

export default AdminPage;
