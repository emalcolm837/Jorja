from flask import Flask, jsonify, request, abort
from flask_cors import CORS
import os
import psycopg2
from psycopg2.extras import RealDictCursor
import requests
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

DATABASE_URL = os.getenv("DATABASE_URL")
MAPBOX_TOKEN = os.getenv("MAPBOX_TOKEN")

# -- Helper Functions -- #

def get_db_connection():
    return psycopg2.connect(DATABASE_URL)

def geocode_location(location_text):
    url = f"https://api.mapbox.com/geocoding/v5/mapbox.places/{location_text}.json"

    params = {
        "access_token": MAPBOX_TOKEN,
        "limit": 1
    }

    response = requests.get(url, params=params)
    data = response.json()

    coords = data["features"][0]["center"]
    lng = coords[0]
    lat = coords[1]

    return lng, lat 

def get_commute_time(origin_lng, origin_lat, dest_lng, dest_lat):
    url = f"https://api.mapbox.com/directions/v5/mapbox/driving/{origin_lng},{origin_lat};{dest_lng},{dest_lat}"

    params = {
        "access_token": MAPBOX_TOKEN,
    }

    response = requests.get(url, params=params)
    response.raise_for_status()

    data = response.json()
    if not data["routes"]:
        abort(400, description="No route found.")

    minutes = data["routes"][0]["duration"] / 60

    return round(minutes, 1)

@app.route("/")
def home():
    return jsonify({"message": "Jorja backend running"})

# -- CRUD Methods -- #

@app.route("/jobs", methods=["GET"])
def get_jobs():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    cur.execute(
        """
        SELECT 
            id,
            company,
            job_title,
            field,
            location,
            salary_min,
            salary_max,
            schedule,
            commute_minutes,
            date_applied,
            status,
            address,
            ST_X(geom) AS lng,
            ST_Y(geom) AS lat
        FROM jobs;
        """
    )
    rows = cur.fetchall()

    cur.close()
    conn.close()

    return jsonify(rows)

@app.route("/jobs", methods=["POST"])
def post_job():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    data = request.json

    company = data["company"]
    title = data["job_title"]
    field = data["field"]
    location = data["location"]
    min_salary = data["salary_min"]
    max_salary = data["salary_max"]
    schedule = data["schedule"]
    date_applied = data["date_applied"]
    status = data["status"]
    address = data["address"]
    
    lng, lat = geocode_location(address)
    minutes = get_commute_time(-73.4264112, 41.4204728, lng, lat)

    cur.execute(
        """
        INSERT INTO jobs (company, job_title, field, location, salary_min, salary_max, schedule, commute_minutes, date_applied, status, address, geom)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))
        RETURNING id, company, job_title, location, salary_min,
            salary_max, schedule, commute_minutes, date_applied, status, address,
            ST_X(geom) AS lng,
            ST_Y(geom) as lat;
        """,
        (company, title, field, location, min_salary, max_salary, schedule, minutes, date_applied, status, address, lng, lat)
    )

    row = cur.fetchone()
    conn.commit()

    cur.close()
    conn.close()

    return jsonify(row), 201

@app.route("/jobs/<job_id>", methods=["PATCH"])
def patch_job(job_id):
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    updates = []
    values = []

    data = request.json

    if not data:
        abort(400, description="Missing request body.")

    if "company" in data:
        updates.append("company = %s")
        values.append(data["company"])
    if "job_title" in data:
        updates.append("job_title = %s")
        values.append(data["job_title"])
    if "field" in data:
        updates.append("field = %s")
        values.append(data["field"])
    if "location" in data:
        updates.append("location = %s")
        values.append(data["location"])
    if "salary_min" in data:
        updates.append("salary_min = %s")
        values.append(data["salary_min"])
    if "salary_max" in data:
        updates.append("salary_max = %s")
        values.append(data["salary_max"])
    if "schedule" in data:
        updates.append("schedule = %s")
        values.append(data["schedule"])
    if "commute_minutes" in data:
        updates.append("commute_minutes = %s")
        values.append(data["commute_minutes"])
    if "date_applied" in data:
        updates.append("date_applied = %s")
        values.append(data["date_applied"])
    if "status" in data:
        updates.append("status = %s")
        values.append(data["status"])
    if "address" in data:
        updates.append("address = %s")
        values.append(data["address"])
        lng, lat = geocode_location(data["address"])
        updates.append("geom = ST_SetSRID(ST_MakePoint(%s, %s), 4326)")
        values.extend([lng, lat])

    if not updates:
        abort(400, description="No fields provided for update.")

    values.append(job_id)

    
    query = f"""
        UPDATE jobs
        SET {', '.join(updates)}
        WHERE id = %s
        RETURNING id, company, job_title, field, location, salary_min,
            salary_max, schedule, commute_minutes, date_applied, status, address,
            ST_X(geom) AS lng,
            ST_Y(geom) as lat;
        """
    
    cur.execute(query, values)
    row = cur.fetchone()

    if row is None:
        abort(404, description="Job not found.")

    conn.commit()

    cur.close()
    conn.close()

    return jsonify(row), 200

@app.route("/jobs/<job_id>", methods=["DELETE"])
def delete_job(job_id):
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    cur.execute("DELETE FROM jobs WHERE id = %s RETURNING *", (job_id,))
    row = cur.fetchone()

    if row is None:
        abort(404, description="No job to delete.")

    conn.commit()
    cur.close()
    conn.close()

    return jsonify(row), 200

# -- Spatial Analysis Methods -- #
@app.route("/jobs/near", methods=["GET"])
def get_jobs_by_distance():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    lat = request.args.get("lat")
    lng = request.args.get("lng")
    radius = request.args.get("radius")

    if lat is None or lng is None or radius is None:
        abort(400, description="Missing parameters.")

    lat = float(lat)
    lng = float(lng)
    radius = float(radius) * 1609.34

    cur.execute(
        """
        SELECT 
            id,
            company,
            job_title,
            field, 
            location,
            salary_min,
            salary_max,
            schedule,
            commute_minutes,
            date_applied,
            status,
            address,
            ST_X(geom) AS lng,
            ST_Y(geom) AS lat,
            ST_Distance(
                geom::geography,
                ST_MakePoint(%s, %s)::geography) / 1609.34 AS distance_miles
        FROM jobs
        WHERE ST_DWithin(
            geom::geography,
            ST_MakePoint(%s, %s)::geography,
            %s
        )
        ORDER BY distance_miles;
        """,
        (lng, lat, lng, lat, radius)
    )

    rows = cur.fetchall()
    if not rows:
        abort(404, description="No jobs within this distance.")

    cur.close()
    conn.close() 

    return jsonify(rows)

@app.route("/jobs/ranked", methods=["GET"])
def ranked_jobs():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    filters = []
    values = []

    lng = request.args.get("lng")
    lat = request.args.get("lat")
    radius = request.args.get("radius")

    company = request.args.get("company")
    field = request.args.get("field")
    location = request.args.get("location")
    salary_min_at_least = request.args.get("salary_min_at_least")
    salary_min_at_most = request.args.get("salary_min_at_most")
    salary_max_at_least = request.args.get("salary_max_at_least")
    salary_max_at_most = request.args.get("salary_max_at_most")
    sch = request.args.get("schedule")
    commute_at_least = request.args.get("commute_minutes_at_least")
    commute_at_most = request.args.get("commute_minutes_at_most")
    status = request.args.get("status")
    score_at_least = request.args.get("score_at_least")
    score_at_most = request.args.get("score_at_most")

    if lat is None or lng is None or radius is None:
        abort(400, description="Missing parameters.")

    lat = float(lat)
    lng = float(lng)
    radius = float(radius) * 1609.34

    if company:
        filters.append("company ILIKE %s")
        values.append(f"%{company}%")

    if field:
        filters.append("field ILIKE %s")
        values.append(f"%{field}%")    

    if location:
        filters.append("location ILIKE %s")
        values.append(f"%{location}%")

    if salary_min_at_least:
        filters.append("salary_min >= %s")
        values.append(int(salary_min_at_least))

    if salary_min_at_most:
        filters.append("salary_min <= %s")
        values.append(int(salary_min_at_most))

    if salary_max_at_least:
        filters.append("salary_max >= %s")
        values.append(int(salary_max_at_least))

    if salary_max_at_most:
        filters.append("salary_max <= %s")
        values.append(int(salary_max_at_most))

    if sch:
        filters.append("schedule = %s")
        values.append(sch)

    if commute_at_least:
        filters.append("commute_minutes >= %s")
        values.append(float(commute_at_least))

    if commute_at_most:
        filters.append("commute_minutes <= %s")
        values.append(float(commute_at_most))

    if status:
        filters.append("status = %s")
        values.append(status)

    extra_where = ""

    if filters:
        extra_where = " AND " + " AND ".join(filters)
        
    query = f"""
        SELECT 
            id,
            company,
            job_title,
            field,
            location,
            salary_min,
            salary_max,
            schedule,
            commute_minutes,
            date_applied,
            status,
            address,
            ST_X(geom) AS lng,
            ST_Y(geom) AS lat,
            ST_Distance(
                geom::geography,
                ST_MakePoint(%s, %s)::geography) / 1609.34 AS distance_miles
        FROM jobs
        WHERE ST_DWithin(
            geom::geography,
            ST_MakePoint(%s, %s)::geography,
            %s
            )
        {extra_where}
        """
    cur.execute(query, [lng, lat, lng, lat, radius] + values)
    
    rows = cur.fetchall()

    for row in rows:
        commute = row["commute_minutes"] or 999
        salary = row["salary_min"] or 0
        schedule = row["schedule"]

        salary_score = salary / 80000 * 0.5 
        commute_score = max(0, min(1 - (commute / 90), 1)) * 0.3
        schedule = schedule.lower()
        if schedule == "in-person":
            schedule_score = 1 * 0.2
        elif schedule == "hybrid":
            schedule_score = 1 * 0.2
        elif schedule == "remote":
            schedule_score = 0.3 * 0.2
            commute_score = 0
            salary_score = salary / 90000 * 0.8

        row["score"] = round((salary_score + commute_score + schedule_score) * 100, 1)

    if score_at_least:
        rows = [row for row in rows if row["score"] >= float(score_at_least)]

    if score_at_most:
        rows = [row for row in rows if row["score"] <= float(score_at_most)]

    rows.sort(key=lambda x: x["score"], reverse=True)

    cur.close()
    conn.close()

    return jsonify(rows)


if __name__ == "__main__":
    app.run(debug=True)
