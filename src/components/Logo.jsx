import './Logo.css';
import { Link } from "react-router";
import logoUrl from '../assets/images/logo.svg';

const siteName = "Pole Dance";
const siteTagline = "Easy Learning";

// The site logo: picture, site name and tagline, as one link.
// Used in the header, the footer and the admin part.
// "to" is where the logo leads: the home page by default, or for example "/admin" in the admin part.
// Its size depends on where it stands: the parent's CSS sets it (for example .footer .logo).
export default function Logo({ to = "/" }) {
    return (
        <Link to={to} className="logo">
            <img src={logoUrl} alt="" />
            <div className="logo-text">
                <p className="site-name">{siteName}</p>
                <p className="site-tagline">{siteTagline}</p>
            </div>
        </Link>
    );
}
