import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const DEFAULT_CIRCLE_COLOR = "#2563eb";
const DEFAULT_CIRCLE_RADIUS = 7;
const RAMP_LOW = "#fef3c7";
const RAMP_MID = "#f97316";
const RAMP_HIGH = "#b91c1c";
const CATEGORY_COLORS = ["#fef3c7", "#fbbf24", "#f97316", "#ef4444", "#b91c1c"];
const CATEGORY_RADII = [6, 8, 10, 12, 14];

const numericAttributes = {
    salary_min: { min: 0, mid: 75000, max: 150000 },
    salary_max: { min: 0, mid: 90000, max: 180000 },
    commute_minutes: { min: 0, mid: 45, max: 90 },
    date_applied_ts: { min: 0, mid: 0, max: 0 },
    score: { min: 0, mid: 50, max: 100 },
};

const getDateTimestamp = (dateString) => {
    if (!dateString) return 0;

    const timestamp = Date.parse(dateString);
    return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getDateRange = (jobs) => {
    const timestamps = jobs
        .map((job) => getDateTimestamp(job.date_applied))
        .filter((timestamp) => timestamp > 0);

    if (timestamps.length === 0) {
        return { min: 0, mid: 0, max: 0 };
    }

    const min = Math.min(...timestamps);
    const max = Math.max(...timestamps);

    if (min === max) {
        return {
            min: min - 1,
            mid: min,
            max: max + 1,
        };
    }

    return {
        min,
        mid: min + ((max - min) / 2),
        max,
    };
};

const getAttributeRange = (mapStyleBy, jobs) => {
    if (mapStyleBy === "date_applied_ts") {
        return getDateRange(jobs);
    }

    return numericAttributes[mapStyleBy] || null;
};

const getUniqueCategories = (jobs, mapStyleBy) => {
    return [...new Set(
        jobs
            .map((job) => job[mapStyleBy])
            .filter((value) => value !== null && value !== undefined && value !== "")
            .map((value) => String(value))
    )].slice(0, 5);
};

const getCategoricalExpression = (jobs, mapStyleBy, values, fallback) => {
    const categories = getUniqueCategories(jobs, mapStyleBy);

    if (categories.length === 0) return fallback;

    return [
        "match",
        ["to-string", ["get", mapStyleBy]],
        ...categories.flatMap((category, index) => [
            category,
            values[index % values.length],
        ]),
        fallback,
    ];
};

const buildJobsGeoJson = (jobs) => {
    return {
        type: "FeatureCollection",
        features: jobs.map((job) => ({
            type: "Feature",
            geometry: {
                type: "Point",
                coordinates: [job.lng, job.lat],
            },
            properties: {
                id: job.id,
                company: job.company,
                job_title: job.job_title,
                field: job.field,
                location: job.location,
                score: job.score,
                commute_minutes: job.commute_minutes,
                salary_min: job.salary_min,
                salary_max: job.salary_max,
                status: job.status,
                schedule: job.schedule,
                date_applied: job.date_applied,
                date_applied_ts: getDateTimestamp(job.date_applied),
                address: job.address
            },
        })),
    };
};

const getNumericColorExpression = (mapStyleBy, range) => [
    "interpolate",
    ["linear"],
    ["coalesce", ["to-number", ["get", mapStyleBy]], range.min],
    range.min, RAMP_LOW,
    range.mid, RAMP_MID,
    range.max, RAMP_HIGH
];

const getNumericRadiusExpression = (mapStyleBy, range) => [
    "interpolate",
    ["linear"],
    ["coalesce", ["to-number", ["get", mapStyleBy]], range.min],
    range.min, 5,
    range.mid, 10,
    range.max, 18
];

const getCirclePaint = (jobs, mapStyleBy, mapSymbolMode) => {
    return {
        radius: getCircleRadius(jobs, mapStyleBy, mapSymbolMode),
        color: getCircleColor(jobs, mapStyleBy, mapSymbolMode),
    };
};

const getCircleColor = (jobs, mapStyleBy, mapSymbolMode) => {
    if (mapSymbolMode !== "color") return DEFAULT_CIRCLE_COLOR;

    const range = getAttributeRange(mapStyleBy, jobs);

    if (range) {
        return getNumericColorExpression(mapStyleBy, range);
    }

    return getCategoricalExpression(jobs, mapStyleBy, CATEGORY_COLORS, DEFAULT_CIRCLE_COLOR);
};

const getCircleRadius = (jobs, mapStyleBy, mapSymbolMode) => {
    if (mapSymbolMode !== "size") return DEFAULT_CIRCLE_RADIUS;

    const range = getAttributeRange(mapStyleBy, jobs);

    if (range) {
        return getNumericRadiusExpression(mapStyleBy, range);
    }

    return getCategoricalExpression(jobs, mapStyleBy, CATEGORY_RADII, DEFAULT_CIRCLE_RADIUS);
};

const getHeatmapWeight = (jobs, mapStyleBy) => {
    const range = getAttributeRange(mapStyleBy, jobs);

    if (!range) return 1;

    return [
        "interpolate",
        ["linear"],
        ["coalesce", ["to-number", ["get", mapStyleBy]], range.min],
        range.min, 0.1,
        range.mid, 0.55,
        range.max, 1
    ];
};


export default function MapView({ jobs, selectedJob, highlightedJobId, mapStyleBy, mapSymbolMode, mapVizMode }) {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const flashAnimation = useRef(null);
    const [isMapReady, setIsMapReady] = useState(false);
    const defaultView = {
        center: [-73.4264112, 41.4204728],
        zoom: 7, 
    };

    useEffect(() => {
        if (map.current) return;

        map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: "mapbox://styles/mapbox/streets-v12",
            center: [-73.4264112, 41.4204728],
            zoom: 7,
        });

        map.current.on('load', () => {
            setIsMapReady(true);
        });

        // return () => map.current.remove();

        const home = document.createElement('div');
        home.innerHTML = "🏠";
        home.style.fontSize = "30px";
        new mapboxgl.Marker({color: '#080808', scale: 1.3}).setLngLat([-73.4264112, 41.4204728]).addTo(map.current)
        .setPopup(new mapboxgl.Popup().setHTML(`<h3>Home! :)</h3>`)).addTo(map.current);
    }, []);

    useEffect(() => {
        if (!isMapReady || !map.current) return;

        const jobsGeoJson = buildJobsGeoJson(jobs);
        const jobsSource = map.current.getSource("jobs");

        if (jobsSource) {
            jobsSource.setData(jobsGeoJson);
            return;
        } 

        map.current.addSource("jobs", {
            type: "geojson",
            data: jobsGeoJson
        });

        const circlePaint = getCirclePaint(jobs, mapStyleBy, mapSymbolMode);

        map.current.addLayer({
            id: "jobs-heatmap",
            type: "heatmap",
            source: "jobs",
            layout: {
                visibility: mapVizMode === "heatmap" || mapVizMode === "both" ? "visible" : "none",
            },
            paint: {
                "heatmap-weight": getHeatmapWeight(jobs, mapStyleBy),
                "heatmap-intensity": 1,
                "heatmap-radius": 28,
                "heatmap-opacity": 0.75,
                "heatmap-color": [
                    "interpolate",
                    ["linear"],
                    ["heatmap-density"],
                    0, "rgba(254, 243, 199, 0)",
                    0.25, RAMP_LOW,
                    0.55, RAMP_MID,
                    1, RAMP_HIGH
                ],
            },
        });

        map.current.addLayer({
            id: "jobs-circles",
            type: "circle",
            source: "jobs",
            layout: {
                visibility: mapVizMode === "points" || mapVizMode === "both" ? "visible" : "none",
            },
            paint: {
                "circle-radius": circlePaint.radius,
                "circle-color": circlePaint.color,
                "circle-stroke-width": 1,
                "circle-stroke-color": "#ffffff",
            },
        });

        map.current.addLayer({
            id: "jobs-highlight",
            type: "circle",
            source: "jobs",
            paint: {
                "circle-radius": 10,
                "circle-color": "rgba(232, 24, 48, 0)",
                "circle-stroke-width": 3,
                "circle-stroke-color": "rgb(232, 24, 48)",
            },
            filter: ["==", ["get", "id"], -1]
        })
        
    }, [jobs, mapStyleBy, mapSymbolMode, mapVizMode, isMapReady]);

    useEffect(() => {
        if (!isMapReady || !map.current) return;
        if (!map.current.getLayer("jobs-circles")) return;

        const circlePaint = getCirclePaint(jobs, mapStyleBy, mapSymbolMode);

        map.current.setPaintProperty("jobs-circles", "circle-radius", circlePaint.radius);
        map.current.setPaintProperty("jobs-circles", "circle-color", circlePaint.color);

        if (map.current.getLayer("jobs-heatmap")) {
            map.current.setPaintProperty("jobs-heatmap", "heatmap-weight", getHeatmapWeight(jobs, mapStyleBy));
        }
    }, [jobs, mapStyleBy, mapSymbolMode, isMapReady]);

    useEffect(() => {
        if (!isMapReady || !map.current) return;

        if (map.current.getLayer("jobs-circles")) {
            map.current.setLayoutProperty(
                "jobs-circles",
                "visibility",
                mapVizMode === "points" || mapVizMode === "both" ? "visible" : "none"
            );
        }

        if (map.current.getLayer("jobs-heatmap")) {
            map.current.setLayoutProperty(
                "jobs-heatmap",
                "visibility",
                mapVizMode === "heatmap" || mapVizMode === "both" ? "visible" : "none"
            );
        }
    }, [mapVizMode, isMapReady]);

    useEffect (() => {
        if (!isMapReady || !map.current) return;

        const handleJobClick = (event) => {
            const feature = event.features[0];
            const coordinates = feature.geometry.coordinates.slice();
            const properties = feature.properties;
            
            new mapboxgl.Popup({ offset: 25 })
            .setLngLat(coordinates)
            .setHTML(`
                <h3>${properties.job_title} @ ${properties.company}</h3>
                <p>Score: ${properties.score}</p>
                <p>Commute: ${properties.commute_minutes}</p>
                <p>Salary Range: ${properties.salary_min}-${properties.salary_max}</p>
                <p>Address: ${properties.address}</p>
                <p>Status: ${properties.status}</p>
            `)
            .addTo(map.current);
        }

        map.current.on("click", "jobs-circles", handleJobClick);
        return () => {map.current.off("click", "jobs-circles", handleJobClick)};
    }, [isMapReady]);

    useEffect(() => {
        if (!map.current || !selectedJob) return;

        map.current.flyTo({
            center: [selectedJob.lng, selectedJob.lat],
            zoom: 10,
            essential: true
        });
    }, [selectedJob]);

    useEffect(() => {
        if (!isMapReady || !map.current) return;
        if (!map.current.getLayer("jobs-highlight")) return;

        if (flashAnimation.current) {
            cancelAnimationFrame(flashAnimation.current);
            flashAnimation.current = null;
        }

        if (highlightedJobId) {
            map.current.setFilter("jobs-highlight", [
                "==",
                ["get", "id"],
                highlightedJobId,
            ]);

            const startedAt = performance.now();

            const pulse = (timestamp) => {
                if (!map.current || !map.current.getLayer("jobs-highlight")) return;

                const elapsed = timestamp - startedAt;
                const progress = (elapsed % 900) / 900;
                const radius = 10 + (progress * 12);
                const opacity = 1 - progress;

                map.current.setPaintProperty("jobs-highlight", "circle-radius", radius);
                map.current.setPaintProperty("jobs-highlight", "circle-stroke-opacity", opacity);
                map.current.setPaintProperty("jobs-highlight", "circle-stroke-width", 2 + (progress * 3));

                flashAnimation.current = requestAnimationFrame(pulse);
            };

            flashAnimation.current = requestAnimationFrame(pulse);
            return () => {
                if (flashAnimation.current) {
                    cancelAnimationFrame(flashAnimation.current);
                    flashAnimation.current = null;
                }
            };
        }
        
        map.current.setFilter("jobs-highlight", ["==", ["get", "id"], -1]);
        map.current.setPaintProperty("jobs-highlight", "circle-radius", 10);
        map.current.setPaintProperty("jobs-highlight", "circle-stroke-opacity", 1);
        map.current.setPaintProperty("jobs-highlight", "circle-stroke-width", 3);

        return () => {
            if (flashAnimation.current) {
                cancelAnimationFrame(flashAnimation.current);
                flashAnimation.current = null;
            }
        };
    }, [highlightedJobId, isMapReady]);

    return (
        <div ref={mapContainer} className="map-container" />
    );
}
