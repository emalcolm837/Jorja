export default function MapStyle({
    mapStyleBy,
    setMapStyleBy,
    mapSymbolMode,
    setMapSymbolMode,
    mapVizMode,
    setMapVizMode,
    onClose,
}) {
    const showNormalPoints = () => {
        setMapVizMode("points");
        setMapSymbolMode("normal");
    };

    return (
        <div className="map-style-panel">
            <div className="panel-header">
                <h3>Symbology</h3>
                <button className="panel-close-button" type="button" onClick={onClose}>
                    Close
                </button>
            </div>

            <button
                className="map-style-reset-button"
                type="button"
                onClick={showNormalPoints}
            >
                Normal Points
            </button>

            <div className="map-style-section">
                <p className="map-style-section-title">Visualization</p>
                <div className="map-style-field">
                    <label>Layer Type</label>
                    <select
                        value={mapVizMode}
                        onChange={(event) => setMapVizMode(event.target.value)}
                    >
                        <option value="points">Points</option>
                        <option value="heatmap">Heatmap</option>
                        <option value="both">Both</option>
                    </select>
                </div>
            </div>

            <div className="map-style-section">
                <p className="map-style-section-title">Style By</p>
                <div className="map-style-field">
                    <label>Point Style</label>
                    <select
                        value={mapSymbolMode}
                        onChange={(event) => setMapSymbolMode(event.target.value)}
                    >
                        <option value="normal">Normal</option>
                        <option value="color">Color Gradient</option>
                        <option value="size">Size Gradient</option>
                    </select>
                </div>

                <div className="map-style-field">
                    <label>Attribute</label>
                    <select
                        value={mapStyleBy}
                        onChange={(event) => setMapStyleBy(event.target.value)}
                    >
                        <option value="company">Company</option>
                        <option value="job_title">Job Title</option>
                        <option value="field">Field</option>
                        <option value="location">Location</option>
                        <option value="salary_min">Minimum Salary</option>
                        <option value="salary_max">Maximum Salary</option>
                        <option value="schedule">Schedule</option>
                        <option value="commute_minutes">Commute</option>
                        <option value="date_applied_ts">Date Applied</option>
                        <option value="status">Status</option>
                        <option value="score">Score</option>
                        <option value="address">Address</option>
                    </select>
                </div>
            </div>
        </div>
    );
}
