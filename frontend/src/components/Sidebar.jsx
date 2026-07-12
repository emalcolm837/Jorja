export default function Sidebar({ jobs }) {
    return (
        <div className="sidebar">
            {jobs.map((job) => (
                <div key={job.id} className="jobs-card">
                    <h3>{job.job_title}</h3>
                    <p>{job.company}</p>
                    
                </div>
            ))}
        </div>
    );
}