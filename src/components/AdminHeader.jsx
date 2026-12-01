import './AdminHeader.css';
import Logo from './Logo';

// Top bar of the admin part: logo (leads to the admin start page), a link to the site, Publish and "Admin".
export default function AdminHeader() {
    return (
        <header className="admin-header">
            <Logo to="/admin" />
            {/* Opens the site for students in a new tab, so the admin page stays open. */}
            <a href="/" target="_blank" rel="noopener" className="admin-view-site">View site</a>
            <div className="admin-header-right">
                {/* TODO: connect Publish (save a snapshot of the elements into the releases table). Disabled until then. */}
                <button type="button" className="admin-publish" disabled>Publish</button>
                <span className="admin-who">Admin</span>
            </div>
        </header>
    );
}
