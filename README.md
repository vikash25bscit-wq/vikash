# RecoveraNova — Disaster Management & Recovery Command Center

**RecoveraNova** is a modern, responsive web and mobile-ready (Capacitor Android APK) **Disaster Management & Recovery Command Center**. It enables coordinators, field responders, and community members to monitor active incidents, coordinate emergency shelters and response teams, manage relief resources, plan recovery milestones, track task progress, and review past operations — all with instant offline-friendly `localStorage` persistence.

---

## Key Features

### Command Dashboard (`index.html`)
- **Live KPI Overview** — Real-time metrics for Active Incidents, Evacuees Sheltered, Teams Deployed, and Resource Readiness.
- **Disaster Recovery Quick Actions** — One-click cards for Emergency SOS, Evacuation Routes, Shelter Finder, and Supply Requests.
- **Tactical Sector Map** — Interactive SVG map plotting active incidents by severity with clickable details.
- **Active Incidents Feed** — Searchable, filterable incident list (`All`, `Critical`, `High`, `Moderate`) with status progression (`Active` → `Responding` → `Resolved`) and a Report New Incident modal.
- **Emergency Shelter Tracker** — Live occupancy progress bars with automatic high-load warnings above 85%.
- **Response Teams Panel** — One-click `Deployed` ↔ `Standby` toggles for field units.
- **Task Status Overview & Recovery Task Board** — Three-column Kanban board (`Pending`, `In Progress`, `Completed`) with search, assignee support, edit, delete, and bulk clear-completed controls.
- **Recovery Activities & Preparedness Checklists** — Interactive checklists with add/delete controls and live readiness percentages.
- **Natural Disaster Awareness & Emergency Safety Instructions** — Quick guides for Floods, Earthquakes, Wildfires, and Cyclones plus immediate action steps.
- **Emergency Contacts** — Built-in hotlines (`112`, `101`, `108`, `1070`) and custom contact storage with one-click `tel:` dialing.
- **Notifications & Updates** — Timestamped recovery alerts with unread badge and **Mark All Read**.
- **Dark / Light Theme Toggle** — Accessible theme switcher persisted in `localStorage`.

### Additional Pages
- **Authentication** (`login.html`, `register.html`) — Client-side validated sign-in and registration with show/hide password toggles and `sessionStorage`.
- **Resource Management** (`resources.html`) — Searchable relief inventory with low-stock indicators, add-resource form, and `+50` quick restocking.
- **Disaster Recovery Planning** (`planning.html`) — 4-phase framework (*Mitigation*, *Preparedness*, *Response*, *Recovery*) and action plan milestones.
- **Progress Tracking** (`progress.html`) — Live completion percentages synced across tasks, activities, and preparedness checklists.
- **Recovery History** (`history.html`) — Searchable archive of past completed disaster responses.
- **User Profile** (`profile.html`) — Editable personal details, role, and assigned sector.
- **Reports** (`reports.html`) — Printable summary of completed and pending recovery tasks.

### Automated Android APK Builds
- **GitHub Actions** (`.github/workflows/build-apk.yml`) — Automatically wraps the web app with Capacitor, compiles a debug `.apk` using Gradle + Java 21, and uploads `RecoveraNova-debug-apk` as a downloadable artifact.

---

## Application Flowchart

```mermaid
flowchart TD
    A["User Opens RecoveraNova"] --> B{"Authenticated?"}
    B -- "No" --> C["login.html / register.html"]
    C --> D["index.html (Command Dashboard)"]
    B -- "Yes" --> D

    D --> E["Live KPIs & Tactical Sector Map"]
    D --> F["Incidents & Shelter Tracking"]
    D --> G["Recovery Task Board & Checklists"]
    D --> H["Awareness, Safety & Contacts"]
    D --> I["Multi-Page Navigation"]

    I --> J["resources.html (Relief Inventory)"]
    I --> K["planning.html (4-Phase Plan)"]
    I --> L["progress.html (Completion Metrics)"]
    I --> M["history.html (Archived Logs)"]
    I --> N["reports.html (Printable Summary)"]
    I --> O["profile.html (User Details)"]

    G --> P["localStorage Persistence"]
    J --> P
    K --> P
    O --> P
    P --> L
    P --> N
```

---

## Tech Stack
- **Frontend:** HTML5, CSS3 (Grid, Flexbox, Custom Properties), Vanilla JavaScript (ES6+)
- **Storage:** Browser `localStorage` & `sessionStorage`
- **Mobile Packaging:** Capacitor Android + Gradle (Java 21) via GitHub Actions

## Getting Started
1. Clone the repository:
   ```bash
   git clone https://github.com/vikash25bscit-wq/vikash.git
   ```
2. Open `index.html` in any modern web browser (no build step required).
3. To download the Android APK, open the **Actions** tab on GitHub, select the latest **Build RecoveraNova APK** run, and download **`RecoveraNova-debug-apk`** from **Artifacts**.
