import { useState, useEffect } from "react";

export default function JobForm({ jfMode, initialJob, onCreate, onEdit, onDelete, onClose }) {
    const isEditMode = jfMode === "edit";
    const formTitle = isEditMode ? "Edit Job" : "Create Job";
    const submitLabel = isEditMode ? "Save Changes" : "Create Job";
    const [formData, setFormData] = useState({
        company: isEditMode ? initialJob?.company ?? "" : "",
        job_title: isEditMode ? initialJob?.job_title ?? "" : "",
        field: isEditMode ? initialJob?.field ?? "" : "",
        location: isEditMode ? initialJob?.location ?? "" : "",
        salary_min: isEditMode ? initialJob?.salary_min ?? "" : "",
        salary_max: isEditMode ? initialJob?.salary_max ?? "" : "",
        schedule: isEditMode ? initialJob?.schedule ?? "" : "",
        date_applied: isEditMode ? initialJob?.date_applied ?? "" : "",
        status: isEditMode ? initialJob?.status ?? "" : "",
        address: isEditMode ? initialJob?.address ?? "" : "",
    })
    const [error, setError] = useState(""); 

    const handleChange = (event) => {
        const fieldName = event.target.name;
        const newValue = event.target.value;
        setFormData((formData) => ({
            ...formData,
            [fieldName]: newValue,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (isEditMode && (!initialJob || !initialJob.id)) {
            setError("No job to edit.");
            return;
        }

        try {
            if (isEditMode) {
                await onEdit(initialJob.id, formData);
            } else {
                await onCreate(formData);
            }
            onClose()
        } catch {
            setError("Submission failed.");
        }
    };

    useEffect(() => {
        if (!initialJob) return;

        setFormData({
            company: initialJob.company || "",
            job_title: initialJob.job_title || "",
            field: initialJob.field || "",
            location: initialJob.location || "",
            salary_min: initialJob.salary_min || "",
            salary_max: initialJob.salary_max || "",
            schedule: initialJob.schedule || "",
            date_applied: initialJob.date_applied || "",
            status: initialJob.status || "",
            address: initialJob.address || "",
        });
    }, [initialJob?.id]);


    return (
        <form className="job-form" onSubmit={handleSubmit}>
            <h3>{formTitle}</h3>

            <div className="job-form-field">
                <label>Company</label>
                <input
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Job Title</label>
                <input
                    name="job_title"
                    value={formData.job_title}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Field</label>
                <input
                    name="field"
                    value={formData.field}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Location</label>
                <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Minimum Salary</label>
                <input
                    name="salary_min"
                    value={formData.salary_min}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Maximum Salary</label>
                <input
                    name="salary_max"
                    value={formData.salary_max}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Schedule</label>
                <input
                    name="schedule"
                    value={formData.schedule}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Date of Application</label>
                <input
                    name="date_applied"
                    value={formData.date_applied}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Status</label>
                <input
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-field">
                <label>Address</label>
                <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                />
            </div>

            <div className="job-form-actions">
                <button className="job-form-button" type="submit">{submitLabel}</button>
                <button className="job-form-button job-form-button-secondary" type="button" onClick={() => onClose()}>
                    Close
                </button>
            </div>
        </form>
    )
}
