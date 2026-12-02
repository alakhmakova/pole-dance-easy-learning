import './AdminElementsPage.css';
import { Link } from "react-router";
import AdminElementRow from '../components/AdminElementRow';

// Admin list of all elements (draft): search, category filter, table with Edit and Delete.
// Layout only: the texts, counts and rows are fixed examples, nothing is loaded yet.
export default function AdminElementsPage() {
    return (
        <>
            <div className="admin-head">
                <div>
                    <h1>Elements</h1>
                    <p>24 of 24 shown. Students see them in the table on each category page.</p>
                </div>
                <Link to="/admin/elements/new" className="btn">Add element</Link>
            </div>

            <div className="admin-toolbar">
                <label className="visually-hidden" htmlFor="admin-search">Search elements</label>
                <input type="search" id="admin-search" className="admin-search" placeholder="Search by name or ID" />
            </div>

            <div className="admin-chips" role="group" aria-label="Filter by category">
                <button type="button" className="admin-chip" aria-pressed="true">All (24)</button>
                <button type="button" className="admin-chip" aria-pressed="false">Flexibility (8)</button>
                <button type="button" className="admin-chip" aria-pressed="false">Strength (8)</button>
                <button type="button" className="admin-chip" aria-pressed="false">Spins on static pole (0)</button>
                <button type="button" className="admin-chip" aria-pressed="false">Spins on spinning pole (8)</button>
            </div>

            <table className="admin-table">
                <thead>
                    <tr>
                        <th scope="col">Element</th>
                        <th scope="col">Tech value</th>
                        <th scope="col">Price</th>
                        <th scope="col" className="admin-col-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <AdminElementRow />
                    <AdminElementRow />
                    <AdminElementRow />
                </tbody>
            </table>
        </>
    );
}
