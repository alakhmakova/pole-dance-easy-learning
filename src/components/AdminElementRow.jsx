import { useState } from 'react';
import './AdminElementRow.css';
import { Link } from "react-router";
import { getLevel } from '../utils';

// One row of the admin elements table: picture and name, tech value and level, price, Edit and Delete.
// The name and Edit open the edit page of this element.
// Delete asks first: the actions cell shows "Delete?" with Yes and Cancel;
// Yes calls onDelete(element.id), the page deletes the element and removes the row.
// Cancel closes the question and calls onCancelDelete, so the page hides an old delete error.
export default function AdminElementRow({ element, categoryName, onDelete, onCancelDelete }) {

    // true while the row waits for "Yes" or "Cancel" after a click on Delete.
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    return (
        <tr className="admin-row">
            <td className="admin-row-element">
                <div className="admin-row-el">
                    <img src={element.image} alt="" className="admin-row-thumb" />
                    <div>
                        <Link to={`/admin/elements/${element.id}`} className="admin-row-name">{element.name}</Link>
                        <p className="admin-row-sub">{element.id} · {categoryName}</p>
                    </div>
                </div>
            </td>
            <td className="admin-row-tech">
                <span className="admin-row-value">{element.techValue}</span>
                <span className="admin-row-level">{getLevel(element.techValue)}</span>
            </td>
            <td className="admin-row-price">€{element.price}</td>
            <td className="admin-row-actions">
                {confirmingDelete ? (
                    <>
                        <span className="admin-confirm-text">Delete?</span>
                        {/* aria-label: a screen reader hears which element will be deleted, not only "Yes". */}
                        <button
                            type="button"
                            className="admin-small-btn admin-small-btn-confirm"
                            aria-label={`Yes, delete ${element.name}`}
                            onClick={() => onDelete(element.id)}
                        >
                            Yes
                        </button>
                        <button
                            type="button"
                            className="admin-small-btn"
                            onClick={() => {
                                setConfirmingDelete(false);
                                onCancelDelete();
                            }}
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <>
                        <Link to={`/admin/elements/${element.id}`} className="admin-small-btn">Edit</Link>
                        <button
                            type="button"
                            className="admin-small-btn admin-small-btn-danger"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            Delete
                        </button>
                    </>
                )}
            </td>
        </tr>
    );
}
