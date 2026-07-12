import { useState } from "react";

export default function Filters({ filters, setFilters, onApplyFilters, onCloseFilters, onResetFilters }) {
    const [error, setError] = useState("");

    const handleChange = async (event) => {
        const fieldName = event.target.name;
        const newValue = event.target.value;
        setFilters((filters) => ({
            ...filters,
            [fieldName]: newValue,
        }));
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        try {
            await onApplyFilters(filters);
            // onCloseFilters();
        } catch {
            setError("Submission failed.")
        }
    };

    return (
        <form className="filters-panel" onSubmit={handleSubmit}>
            <h3>Filters</h3>

            <div className="filters-field">
                <label>Company</label>
                <input
                    name="company"
                    value={filters.company}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Field</label>
                <input
                    name="field"
                    value={filters.field}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Location</label>
                <input
                    name="location"
                    value={filters.location}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Min Salary &gt;= </label>
                <input
                    name="salary_min_at_least"
                    value={filters.salary_min_at_least}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Min Salary &lt;=</label>
                <input
                    name="salary_min_at_most"
                    value={filters.salary_min_at_most}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Max Salary &gt;=</label>
                <input
                    name="salary_max_at_least"
                    value={filters.salary_max_at_least}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Max Salary &lt;=</label>
                <input
                    name="salary_max_at_most"
                    value={filters.salary_max_at_most}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Commute Time &gt;=</label>
                <input
                    name="commute_minutes_at_least"
                    value={filters.commute_minutes_at_least}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Commute Time &lt;=</label>
                <input
                    name="commute_minutes_at_most"
                    value={filters.commute_minutes_at_most}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Schedule</label>
                <input
                    name="schedule"
                    value={filters.schedule}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Status</label>
                <input
                    name="status"
                    value={filters.status}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Score &gt;</label>
                <input
                    name="score_at_least"
                    value={filters.score_at_least}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-field">
                <label>Score &lt;</label>
                <input
                    name="score_at_most"
                    value={filters.score_at_most}
                    onChange={handleChange}
                />
            </div>

            <div className="filters-actions">
                <button className="filters-button" type="submit">Submit</button>
                <button className="filters-button filters-button-secondary" type="button" onClick={() => onCloseFilters()}>
                    Close
                </button>
                <button className="filters-button filters-button-secondary" type="button" onClick={() => onResetFilters()}>
                    Reset
                </button>
            </div>
        </form>
    )

}
