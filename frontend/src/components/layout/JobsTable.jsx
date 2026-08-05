import { useState } from 'react'

export default function JobsTable({ jobs }) {
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState(null);
    
    const validKeys = jobs.length > 0
        ? Object.keys(jobs[0]).filter((key) => key !== 'id')
        : [];

    const sortedJobs = [...jobs].sort((a, b) => {
        if (!sortKey || !sortDir) return 0;

        let A = a[sortKey];
        let B = b[sortKey];

        if (!isNaN(A) && !isNaN(B)) {
        A = Number(A);
        B = Number(B);
        }

        if (typeof A === 'string' && typeof B === 'string') {
            return sortDir === 'asc' ? A.localeCompare(B) : B.localeCompare(A);
        }

        if (A < B) return sortDir === 'asc' ? -1 : 1;
        if (A > B) return sortDir === 'asc' ? 1 : -1;

        return 0;
    });

    const toggleSort = (key) => {
        if (!validKeys.includes(key)) {
            console.warn(`Rejected invalid sort key: ${key}`);
            return;
    }

    if (sortKey !== key) {
            setSortKey(key);
            setSortDir('desc');
      return;
    }

        if (sortDir === 'desc') {
            setSortDir('asc');
      return;
    }

        if (sortDir === 'asc') {
            setSortKey(null);
            setSortDir(null);
      return;
    } 

        setSortDir('desc');
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString)

    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const year = date.getUTCFullYear();

    return `${month}-${day}-${year}`;
  };

    return (
        <div className="jobs-table-shell">
            <div className="jobs-table">
                <div className="jobs-table-row jobs-table-header">
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('company')}>
                        Company
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('job_title')}>
                        Title
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('field')}>
                        Field
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('location')}>
                        Location
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('salary_min')}>
                        Min Salary
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('salary_max')}>
                        Max Salary
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('schedule')}>
                        Schedule
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('commute_minutes')}>
                        Commute
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('date_applied')}>
                        Date Applied
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('status')}>
                        Status
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('address')}>
                        Address
                    </button>
                    <button className="jobs-table-sort-button" type="button" onClick={() => toggleSort('score')}>
                        Score
                    </button>
                </div>

                <div className="jobs-table-body">
                    {sortedJobs.map((job) => (
                        <div className="jobs-table-row job-row" key={job.id}>
                            <div className="jobs-table-cell">{job.company}</div>
                            <div className="jobs-table-cell jobs-table-cell-scroll">{job.job_title}</div>
                            <div className="jobs-table-cell">{job.field}</div>
                            <div className="jobs-table-cell">{job.location}</div>
                            <div className="jobs-table-cell">{job.salary_min}</div>
                            <div className="jobs-table-cell">{job.salary_max}</div>
                            <div className="jobs-table-cell">{job.schedule}</div>
                            <div className="jobs-table-cell">{job.commute_minutes}</div>
                            <div className="jobs-table-cell jobs-table-cell-scroll">{formatDate(job.date_applied)}</div>
                            <div className="jobs-table-cell">{job.status}</div>
                            <div className="jobs-table-cell jobs-table-cell-scroll">{job.address}</div>
                            <div className="jobs-table-cell">{job.score}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
