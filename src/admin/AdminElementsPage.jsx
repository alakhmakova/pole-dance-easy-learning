import './AdminElementsPage.css';
import { Link } from "react-router";
import AdminElementRow from '../components/AdminElementRow';
import { deleteElementById, getAllCategoriesAdmin, getAllElementsAdmin } from '../api';
import { useEffect, useState } from 'react';
import { matchesSearch } from '../utils';

// Admin list of all elements (draft): search, category filter, table with Edit and Delete.
// Loads the draft elements and categories from Supabase; search and category buttons choose which rows are shown.
export default function AdminElementsPage() {

    const [elements, setElements] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState('All'); // selected category filter: 'All' or a category id
    const [searchText, setSearchText] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    // Text shown above the table when a delete fails; '' = no message. Separate from error,
    // because error replaces the whole page with "could not be loaded".
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        let ignore = false;
        // Each setter runs only if this request is still the current one (ignore is false).
        Promise.all([getAllCategoriesAdmin(), getAllElementsAdmin()])
            .then(([loadedCategories, loadedElements]) => {
                if (!ignore) {
                    setCategories(loadedCategories);
                    setElements(loadedElements);
                }
            })
            .catch(err => {
                // Technical details for the developer (F12 -> Console), do not show them to the user on the screen
                console.error(err);
                if (!ignore) setError(true);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        // Cleanup: React calls this function when the page is closed.
        // ignore = true marks the request as outdated, so a late response
        // does not update the state of a page that is no longer shown.
        return () => {
            ignore = true;
        }
    }, []);

    // Deletes the element in Supabase, then removes it from the elements state,
    // so the row disappears without loading the whole list again.
    async function handleDelete(id) {
        setDeleteError('');
        try {
            await deleteElementById(id);
            setElements(elements.filter(element => element.id !== id));
        } catch (err) {
            // Technical details for the developer (F12 -> Console), a short message for the user.
            console.error(err);
            setDeleteError(`Element ${id} could not be deleted. Please try again.`);
        }
    }

    // Returns the name of the category with this id.
    // If there is no such category, find gives undefined: ?. then returns undefined instead of an error,
    // and ?? shows the id itself, so the row is never empty and the page does not crash.
    function getCategoryNameById(id) {
        const categoryById = categories.find(cat => cat.id === id);
        return categoryById?.name ?? id;
    }


    // No <main> here: AdminLayout already wraps every admin page in <main>.
    if (loading) return <p className='status-message'>Loading...</p>;
    // Short message for the user, without technical details
    if (error) return <p className='status-message'>Elements could not be loaded.</p>;

    // Elements shown in the table: the name or the id contains the search text,
    // and the category matches the chosen button ('All' shows every category).

    const visibleElements = elements.filter(element => (matchesSearch(element.name, searchText) || matchesSearch(element.id, searchText)) && (selectedCategoryId === 'All' || element.categoryId === selectedCategoryId));
    const listElements = visibleElements.map(element =>
        <AdminElementRow
            key={element.id}
            element={element}
            categoryName={getCategoryNameById(element.categoryId)}
            onDelete={handleDelete}
            onCancelDelete={() => setDeleteError('')}
        />
    );
    const filterButtons = categories.map(cat =>
        <button type="button" className="admin-chip" aria-pressed={selectedCategoryId === cat.id} onClick={() => setSelectedCategoryId(cat.id)} key={cat.id}>
            {cat.name} ({elements.filter(e => e.categoryId === cat.id).length})
        </button>
    );

    return (
        <>
            <div className="admin-head">
                <div>
                    <h1>Elements</h1>
                    <p>{visibleElements.length} of {elements.length} shown. Students see the changes after Publish.</p>
                </div>
                <Link to="/admin/elements/new" className="btn">Add element</Link>
            </div>

            {deleteError && <p className="admin-alert" role="alert">{deleteError}</p>}

            <div className="admin-toolbar">
                <label className="visually-hidden" htmlFor="admin-search">Search elements</label>
                <input
                    type="search"
                    id="admin-search"
                    className="admin-search"
                    placeholder="Search by name or ID"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)} />
            </div>

            <div className="admin-chips" role="group" aria-label="Filter by category">
                <button type="button" className="admin-chip" aria-pressed={selectedCategoryId === 'All'} onClick={() => setSelectedCategoryId('All')}>All ({elements.length})</button>
                {filterButtons}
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
                {/* A table may hold only rows, so the message is one row with one cell across all 4 columns. */}
                <tbody>
                    {visibleElements.length === 0 ? (
                        <tr className="admin-empty">
                            <td colSpan={4} className="status-message">No elements match your search.</td>
                        </tr>
                    ) : (
                        listElements
                    )}
                </tbody>
            </table>
        </>
    );
}
