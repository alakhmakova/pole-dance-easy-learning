import { useState, useEffect } from 'react';
import { Navigate, Outlet } from "react-router";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import { supabase } from "../supabase";
import './AdminLayout.css';

// Layout of the admin part: header, side menu and the current admin page (Outlet).
// It also guards every admin page: only a signed-in admin sees them,
// everybody else is sent to the sign-in page.
export default function AdminLayout() {
    // The Supabase session: proof that the admin is signed in.
    // undefined = still checking, null = nobody is signed in, an object = signed in.
    const [session, setSession] = useState(undefined);

    // Runs once, when the admin part opens: asks Supabase whether somebody is signed in.
    // Supabase keeps the session in the browser after signInWithPassword, so it survives a page reload.
    useEffect(() => {
        let ignore = false;
        supabase.auth.getSession()
            .then(({ data }) => {
                if (!ignore) setSession(data.session);
            });
        return () => {
            ignore = true;
        };
    }, []);

    if (session === undefined) {
        return <main className='container'><p className='status-message'>Loading...</p></main>;
    }

    // Not signed in: go to the sign-in page. "replace" keeps the closed page out of the browser history,
    // so the Back button does not return to it.
    if (session === null) {
        return <Navigate to="/admin/login" replace />;
    }

    return (
        <>
            <AdminHeader />
            <div className="admin-shell">
                <AdminSidebar />
                <main className="admin-main">
                    <div className="admin-page">
                        <Outlet />
                    </div>
                </main>
            </div>
        </>
    );
}
