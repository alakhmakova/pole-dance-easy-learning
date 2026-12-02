import './AdminElementRow.css';
import { Link } from "react-router";

// One row of the admin elements table: picture and name, tech value and level, price, Edit and Delete.
// Layout only: the element shown is a fixed example (F4 Front Split 1).
export default function AdminElementRow() {
  
    return (
        <tr className="admin-row">
            <td className="admin-row-element">
                <div className="admin-row-el">
                    <img src="/images/elements/f4.jpg" alt="" className="admin-row-thumb" />
                    <div>
                        <Link to="/admin/elements/F4" className="admin-row-name">Front Split 1</Link>
                        <p className="admin-row-sub">F4 · Flexibility</p>
                    </div>
                </div>
            </td>
            <td className="admin-row-tech">
                <span className="admin-row-value">0.2</span>
                <span className="admin-row-level">Beginner</span>
            </td>
            <td className="admin-row-price">€4</td>
            <td className="admin-row-actions">
                <Link to="/admin/elements/F4" className="admin-small-btn">Edit</Link>
                <button type="button" className="admin-small-btn admin-small-btn-danger">Delete</button>
            </td>
        </tr>
    );
}
