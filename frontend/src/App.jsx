import { useState, useEffect } from 'react'
import MapView from "./components/MapView";
import axios from 'axios';
import './App.css'
import Toolbar from './components/layout/Toolbar';
import LeftPanel from './components/layout/LeftPanel';
import RightPanel from './components/layout/RightPanel';
import JobsTable from './components/layout/JobsTable';
import JobForm from './components/JobForm';
import Filters from './components/Filters';
import MapStyle from './components/MapStyle';

const emptyFilters = {
    company: "",
    field: "",
    location: "",
    commute_minutes_at_least: "",
    commute_minutes_at_most: "",
    schedule: "",
    status: "",
    salary_min_at_least: "",
    salary_min_at_most: "",
    salary_max_at_least: "",
    salary_max_at_most: "",
    score_at_least: "",
    score_at_most: "",
  };  

function App() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [jfMode, setJFMode] = useState("create");
  const [editingJob, setEditingJob] = useState(null);
  const [rpMode, setRpMode] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [highlightedJobId, setHighlightedJobId] = useState(null);
  const [mapStyleBy, setMapStyleBy] = useState("status");
  const [mapSymbolMode, setMapSymbolMode] = useState("normal");
  const [mapVizMode, setMapVizMode] = useState("points");

  const flashJob = (jobId) => {
    setHighlightedJobId(jobId);

    setTimeout(() => {
      setHighlightedJobId(null);
    }, 3000);
  };

  const togglePopupOpen = () => {
    setPopupOpen(isOpen => !isOpen)
  };

  const openCreateJobForm = () => {
    setRpMode("jobForm");
    setJFMode("create");
    setEditingJob(null);
  };

  const openEditJobForm = (job) => {
    setRpMode("jobForm");
    setJFMode("edit");
    setEditingJob(job);
  };

  const closeJobForm = () => {
    setRpMode(null);
    setJFMode(null);
    setEditingJob(null);
  };

  const openFilters = () => {
    setRpMode("filters");
  }

  const closeFilters = () => {
    setRpMode(null);
  }

  const resetFilters = () => {
    setFilters(emptyFilters);
    applyFilters(emptyFilters);
  }

  const openMapStyle = () => {
    setRpMode("mapStyle");
  }

  const closeMapStyle = () => {
    setRpMode(null);
  }

  const createJob = async (formData) => {
    const res = await axios.post("http://127.0.0.1:5000/jobs", formData);
    setJobs((currentJobs) => [...currentJobs, res.data]);
  };

  const editJob = async (jobId, formData) => {
    const res = await axios.patch(`http://127.0.0.1:5000/jobs/${jobId}`, formData);
    setJobs((currentJobs) => 
      currentJobs.map((job) =>
        job.id === jobId ? res.data : job
      )
    );
  };

  const deleteJob = async (jobId) => {
    await axios.delete(`http://127.0.0.1:5000/jobs/${jobId}`);
    setJobs((currentJobs) =>
      currentJobs.filter((job) =>
        job.id !== jobId)
    );
  };

  const applyFilters = async (filters) => {
    const params = {
      lat: 41.2815,
      lng: -73.4982,
      radius: 100,
    }

    for (const filter in filters) {
      const value = filters[filter];

      if (value !== "") {
        params[filter] = value;
      }
    }

    const res = await axios.get("http://127.0.0.1:5000/jobs/ranked", {
      params
    });

    setJobs(res.data);
  };

   useEffect(() => {
          axios
              .get("http://127.0.0.1:5000/jobs/ranked", {
                  params: {
                      lat: 41.2815,
                      lng: -73.4982,
                      radius: 100
                  }
              })
              .then((res) => {
                  console.log(res.data); 
                  setJobs(res.data);
              })
              .catch((err) => {
                  console.error("Failed to fetch jobs:", err);
              });
      }, []);
    

  return (
    <div className="app">
      <Toolbar jobs={jobs} onPopup={togglePopupOpen} openCreate={openCreateJobForm} openFilter={openFilters} openMapStyle={openMapStyle} />
      {popupOpen && <JobsTable jobs={jobs} />}
      <LeftPanel 
        jobs={jobs}
        onSelectJob={setSelectedJob}
        openCreate={openCreateJobForm}
        openEdit={openEditJobForm}
        onDelete={deleteJob}
        onFlashJob={flashJob}
      />
      <MapView 
        jobs={jobs} 
        selectedJob={selectedJob} 
        highlightedJobId={highlightedJobId} 
        mapStyleBy={mapStyleBy} 
        mapSymbolMode={mapSymbolMode}
        mapVizMode={mapVizMode} 
        className='map-container' 
      />
      <RightPanel>
        {rpMode === "jobForm" && (
          <JobForm
            jfMode={jfMode}
            initialJob={editingJob}
            onCreate={createJob}
            onEdit={editJob}
            onDelete={deleteJob}
            onClose={closeJobForm}
          />
        )}

        {rpMode === "filters" && (
          <Filters
            onApplyFilters={applyFilters}
            onCloseFilters={closeFilters}
            onResetFilters={resetFilters}
            filters={filters}
            setFilters={setFilters}
          />
        )}

        {rpMode === "mapStyle" && (
          <MapStyle
            mapStyleBy={mapStyleBy}
            setMapStyleBy={setMapStyleBy}
            mapSymbolMode={mapSymbolMode}
            setMapSymbolMode={setMapSymbolMode}
            mapVizMode={mapVizMode}
            setMapVizMode={setMapVizMode}
            onClose={closeMapStyle}
          />
        )}
      </RightPanel> 
    </div>
  );
}

export default App;
