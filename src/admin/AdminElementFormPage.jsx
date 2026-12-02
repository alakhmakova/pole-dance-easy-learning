import './AdminElementFormPage.css';
import { Link } from "react-router";

// Admin page to add a new element (/admin/elements/new) or edit one (/admin/elements/:id).
// Layout only: the fields show a fixed example (F4 Front Split 1), nothing is loaded or saved yet.
// defaultValue / defaultChecked only fill the fields once; they are not connected to state.
export default function AdminElementFormPage() {
    return (
        <>
            <div className="admin-form-head">
                <Link to="/admin" className="admin-back">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                    Elements
                </Link>
                <h1>Edit F4</h1>
            </div>

            <form className="admin-form">
                <div className="admin-fields-row">
                    <div className="admin-field">
                        <label htmlFor="el-id">ID</label>
                        <input type="text" id="el-id" defaultValue="F4" readOnly />
                        <span className="admin-hint">The IPSF code can not be changed.</span>
                    </div>
                    <div className="admin-field">
                        <label htmlFor="el-name">Name</label>
                        <input type="text" id="el-name" defaultValue="Front Split 1" />
                    </div>
                </div>

                <fieldset className="admin-fieldset">
                    <legend>Category</legend>
                    <div className="admin-radios">
                        <label className="admin-radio"><input type="radio" name="category" value="flexibility" defaultChecked /> Flexibility</label>
                        <label className="admin-radio"><input type="radio" name="category" value="strength" /> Strength</label>
                        <label className="admin-radio"><input type="radio" name="category" value="static-spins" /> Spins on static pole</label>
                        <label className="admin-radio"><input type="radio" name="category" value="spinning-spins" /> Spins on spinning pole</label>
                    </div>
                </fieldset>

                <div className="admin-fields-row">
                    <div className="admin-field">
                        <label htmlFor="el-tech">Tech value (0.1–1.0)</label>
                        <input type="number" id="el-tech" min="0.1" max="1" step="0.1" inputMode="decimal" defaultValue="0.2" />
                        <span className="admin-hint">Students see: <b>Beginner</b></span>
                    </div>
                    <div className="admin-field">
                        <label htmlFor="el-price">Price (€)</label>
                        <input type="number" id="el-price" min="0" step="1" inputMode="numeric" defaultValue="4" />
                    </div>
                </div>

                <fieldset className="admin-fieldset">
                    <legend>Picture</legend>
                    <div className="admin-upload">
                        <img src="/images/elements/f4.jpg" alt="Current picture" className="admin-upload-preview" />
                        <div className="admin-upload-side">
                            <label className="admin-small-btn admin-upload-btn">
                                Replace picture
                                <input type="file" accept="image/jpeg,image/png,image/webp" />
                            </label>
                            <span className="admin-hint">JPG, PNG or WebP, up to 5 MB.</span>
                        </div>
                    </div>
                </fieldset>

                <div className="admin-field">
                    <label htmlFor="el-description">Description</label>
                    <textarea id="el-description" rows="4" defaultValue="An upright front split on the pole, holding on with the grip of your choice." />
                </div>

                <fieldset className="admin-fieldset">
                    <legend>IPSF criteria</legend>
                    <div className="admin-criterion">
                        <input type="text" aria-label="Criterion 1 label" placeholder="Label" defaultValue="Legs" />
                        <input type="text" aria-label="Criterion 1 text" placeholder="What the judges check" defaultValue="Both legs extended in a front split" />
                        <button type="button" className="admin-icon-btn" aria-label="Remove criterion 1">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                        </button>
                    </div>
                    <div className="admin-criterion">
                        <input type="text" aria-label="Criterion 2 label" placeholder="Label" defaultValue="Hold" />
                        <input type="text" aria-label="Criterion 2 text" placeholder="What the judges check" defaultValue="At least 2 seconds" />
                        <button type="button" className="admin-icon-btn" aria-label="Remove criterion 2">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                        </button>
                    </div>
                    <button type="button" className="admin-add-row">+ Add criterion</button>
                </fieldset>

                <div className="admin-form-actions">
                    <button type="submit" className="btn">Save</button>
                    <Link to="/admin" className="btn btn-ghost">Cancel</Link>
                </div>
            </form>
        </>
    );
}
