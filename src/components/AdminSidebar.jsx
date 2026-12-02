import './AdminSidebar.css';
import { NavLink, useNavigate } from "react-router";
import { supabase } from '../supabase';

// Side menu of the admin part: the sections (for now only Elements) and Log out at the bottom.
export default function AdminSidebar() {
    const navigate = useNavigate();

    // Ends the Supabase session and goes back to the sign-in page.
    async function handleLogout() {
        await supabase.auth.signOut();
        navigate('/admin/login');
    }

    return (
        <nav className="admin-sidebar" aria-label="Admin sections">
            <p className="admin-sidebar-group">Catalogs</p>
            {/* NavLink adds the class "active" when its address is open: /admin and every page under it (add, edit). */}
            <NavLink to="/admin" className="admin-nav-link">Elements</NavLink>
            <button type="button" className="admin-logout" onClick={handleLogout}>Log out</button>
        </nav>
    );
}
