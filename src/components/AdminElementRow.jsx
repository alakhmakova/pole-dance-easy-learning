import { useState } from 'react';
import './AdminElementRow.css';
import { Link } from "react-router";
import { getLevel } from '../utils';

// One row of the admin elements table: picture and name, tech value and level, price, Edit and Delete.
// The name and Edit open the edit page of this element.
// TODO: Delete button: ask for confirmation (confirmingDelete), then call onDelete. Not connected yet.
export default function AdminElementRow({ element, categoryName, onDelete }) {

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
                <Link to={`/admin/elements/${element.id}`} className="admin-small-btn">Edit</Link>
                <button type="button" className="admin-small-btn admin-small-btn-danger">Delete</button>
            </td>
        </tr>
    );
}
