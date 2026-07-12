import { useState } from 'react';

export default function LeftPanel({ jobs, onSelectJob, openCreate, openEdit, onDelete, onFlashJob }) {
    const [selectedJobId, setSelectedJobId] = useState(null);

    const togglePopup = (jobId) => {
        setSelectedJobId((currentJobId) => currentJobId === jobId ? null : jobId);
    };

    const closePopup = () => setSelectedJobId(null);

    return (
        <div className="left-panel">
            <h3>Jobs</h3>
            {jobs.map((job) => (
                <div key={job.id} className="job-list-item">
                    <button onClick={() => togglePopup(job.id)} className="job-list-button">
                        <p>{job.job_title} @ {job.company}</p>
                    </button>

                    {selectedJobId === job.id && (
                        <div className="job-popup">
                            <p>{job.job_title} @ {job.company} </p>
                            <button key={job.id} onClick={() => onFlashJob(job.id)}>
                                Flash 
                            </button>
                            <button onClick={() => openEdit(job)}>
                                Edit
                            </button>
                            <button onClick={() => onDelete(job.id)}>
                                Delete
                            </button>
                            <button onClick={() => onSelectJob(job)}>
                                Fly To
                            </button>
                            <button onClick={closePopup} className="close-btn">
                                Close
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
