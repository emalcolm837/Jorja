# Jorja

Quick Summary (for those who don't want to read the longer version): Jorja is a full-stack job application tracker that maps applications, ranks opportunities, and helps compare roles by salary, commute, schedule, and status.

(1) What is Jorja?

I guess first things first, for whoever is reading this (if anyone is reading this, which I'd hope someone is considering this is a job application application, or a JobAppApp if you will lmao. Oh I kinda gave it away prematurely, oh well.) you're probably wondering what the inspiration for the name was. Or maybe you aren't and you just want to know what the point of all this is. Or maybe you don't care about either! But if you are interested, the name is actually a hint! There is an artist I used to listen to once upon a time early on in high school named Jorja Smith, and she had released an album called...uhhh. I don't actually remember. But one of the songs I liked on it was called Where Did I Go? If you've gotten this far, go listen to it, it's pretty good. I think. It's been a while since I heard it. Anyways, this project is an app I created to help me keep track of every single job I've applied to. There are other features that I'll get into, but probably the most important one (and the reason why that song in particular became the reference) is the scoring feature. Every job in the database examines certain fields and returns a score that acts as a guide for me to decide where I should go! (are we getting it yet?) Of course, there's a bit of arrogance (or wishful thinking, however you want to phrase it) here that assumes I'd even have an abundance of options to choose from, but in the event that this project 1, helps get me a job and 2, I find myself in a position where I do have multiple offers, this would be pretty cool. Anyway I'm talking a lot, let's get to the rest of this now. 

(2) The App

![Jorja App Screenshot](./docs/JorjaHome.png)

What you see here is the home page of the app. There're a lot of things shown here, and I'd imagine (or hope) that it's all pretty self-explanatory. The toolbar at the top of the screen gives access to 4 main functions:

- Jobs Table: clicking it will toggle the appearance of the table that you see at the bottom of the screen.

- Add Job: clicking will open up the Create Job panel that you see in the right panel. 

- Symbology: clicking will open up the Symbology pane in the right panel that enables you to change the appearance of the job markers that appear on screen, as well as the option to turn the map into a heatmap. 

![Jorja Symbology Screenshot](./docs/JorjaSymbology.png)

- Filters: clicking will open the Filters pane in the right panel that will allow you to determine what jobs are displayed based on the values entered into the fields. 

![Jorja Filters Screenshot](./docs/JorjaFilters.png)

(3) Tech Stack

```txt
Languages: JavaScript/JSX, Python, HTML, CSS, SQL
Frontend: React, Vite, Axios, Mapbox GL
Backend: Flask, Flask-CORS, psycopg2
Database: PostgreSQL/PostGIS
External API: Mapbox
```

(4) Features 

- Add, edit, and delete job applications
- View jobs on a Mapbox map
- Geocode job addresses
- Calculate commute time
- Filter by company, field, location, salary, schedule, commute, status, score
- Rank jobs by salary, commute, and schedule
- Style map markers by status or other job attributes

(5) Project Structure

```txt
backend/
  app.py

frontend/
  src/
    App.jsx
    api/
    components/
    components/layout/
```

(6) Environment Variables

```env
DATABASE_URL=postgresql://...
MAPBOX_TOKEN=...
VITE_MAPBOX_TOKEN=...
```

The frontend expects the Flask API at:

```txt
http://127.0.0.1:5000
```

Small but important note: the backend uses `MAPBOX_TOKEN`, and the frontend uses `VITE_MAPBOX_TOKEN`.

(7) Setup Instructions

Backend Commands:
```bash
cd backend
python3 app.py
```

Frontend Commands:
```bash
cd frontend
npm install
npm run dev
```

This project expects a PostgreSQL/PostGIS database with a `jobs` table. The schema/migration file is not currently included in the repo, so you will need to create/configure the database before the backend can fully run.

(8) API Routes

```txt
GET    /jobs
POST   /jobs
PATCH  /jobs/<job_id>
DELETE /jobs/<job_id>
GET    /jobs/near
GET    /jobs/ranked
```

(9) Some important notes...

- date_applied should be sent as YYYY-MM-DD

- job addresses are geocoded through Mapbox

- ranked jobs require lat, lng, and radius query params

(10) Current Limitations / Future Improvements

- Authentication is not built in yet.

- The database schema/migration file is not currently included, so someone running this project elsewhere would need to recreate the `jobs` table manually or connect their own Supabase/PostgreSQL database.

- The home location used for commute calculations is currently hardcoded.

- The app is mostly set up for local development right now, not production deployment.
