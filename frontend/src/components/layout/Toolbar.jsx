export default function Toolbar({ jobs, onPopup, openCreate, openFilter, openMapStyle }) {

    return (
        <div className="toolbar">
            <div className="toolbar-brand">
                <span className="toolbar-title">Jorja</span>
            </div>
            <div className="toolbar-actions">
                <button className="toolbar-button" onClick={() => onPopup()}>
                    Jobs Table
                </button>
                <button className="toolbar-button" onClick={() => openCreate()}>
                    Add Job
                </button>
                <button className="toolbar-button" onClick={() => openMapStyle()}>
                    Symbology
                </button>
                <button className="toolbar-button" onClick={() => openFilter()}>
                    Filters
                </button>
            </div>
            <div className="toolbar-logo" aria-hidden="true">
                <span className="toolbar-logo-ray toolbar-logo-ray-left" />
                <span className="toolbar-logo-ray toolbar-logo-ray-center" />
                <span className="toolbar-logo-ray toolbar-logo-ray-right" />
                <span className="toolbar-logo-bulb" />
                <span className="toolbar-logo-base" />
            </div>
        </div>
    )
}
