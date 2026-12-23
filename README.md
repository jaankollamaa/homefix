# HomeFix – Household Maintenance and Repair Tracker

HomeFix is a web application for keeping track of household appliances, their maintenance and their repair history. It runs entirely in the browser, with no account and no server.

## Live Demo

- **Application:** [https://jaankollamaa.github.io/homefix/](https://jaankollamaa.github.io/homefix/)
- **Development diary:** [https://jaankollamaa.github.io/homefix/#diary](https://jaankollamaa.github.io/homefix/#diary)
- **Tests:** [https://jaankollamaa.github.io/homefix/tests.html](https://jaankollamaa.github.io/homefix/tests.html)

## Screenshots

All screenshots use made-up data.

### Dashboard
![Dashboard with appliance and task counts and a list of tasks needing attention](docs/screenshots/dashboard.jpg)

### My Appliances
![Three appliance cards with their brand, model and purchase date](docs/screenshots/appliances.jpg)

### Maintenance
![Overdue and upcoming maintenance tasks](docs/screenshots/maintenance.jpg)

### Repair History
![Repair records with dates, costs and the total cost](docs/screenshots/repairs.jpg)

## 1. Project Name

**HomeFix – Household Maintenance and Repair Tracker**

## 2. Project Purpose

Many households own several appliances, such as washing machines, dishwashers, refrigerators and ovens. Information about their maintenance, repairs and purchase details is often scattered across different documents or simply forgotten.

HomeFix keeps it in one place: you register your appliances, schedule maintenance tasks and record repairs, so each appliance has a history. This makes household maintenance easier to organize and can help appliances last longer.

## 3. Target Audience

- Homeowners who want to manage their household appliances.
- People living in apartments who want to keep track of maintenance.
- Tenants who want to document appliance conditions and repairs.
- Landlords who manage appliances in rental properties.
- Anyone who wants to organize household maintenance information in one place.

## 4. Features

### 4.1 Appliance Management
- Add, edit and delete appliances. Only the name is required; category, brand, model, purchase date and warranty end date are optional.
- Deleting an appliance also deletes its tasks and repairs, so you have to type a confirmation first.

### 4.2 Maintenance Tracking
- Create tasks for an appliance with a title, due date and optional description.
- Tasks are grouped into overdue, upcoming and completed.
- Mark tasks as done, or reopen them.
- A task can repeat every chosen number of months. Completing it schedules the next one, counted from the day it was done.

### 4.3 Repair History
- Record a problem, what was done, the repair date and the cost.
- See every repair, newest first, with the total cost.

Each appliance also has its own history page, showing its details, tasks, repairs and total repair cost.

### 4.4 Dashboard
- Counts of appliances, tasks due in the next 30 days and overdue tasks.
- Warranties ending in the next 30 days. Expired ones are marked on the appliance.
- A list of what needs attention and the 5 latest repairs and completed tasks.

### 4.5 Usability and Data Safety
- Search appliances and repairs, and filter tasks and repairs by appliance.
- Export all data to a file from the dashboard, and import it again.
- Light and dark theme, and a layout for both desktop and mobile screens.
- Asks before discarding changes when you open another record in a half-filled form.
- Data is saved in the browser and checked when loaded. Damaged data is backed up and the app shows a warning.

## 5. Technologies

| Technology | Purpose |
|---|---|
| HTML | Structure of the application. |
| CSS | Styling and responsive layout. |
| JavaScript (ES modules) | Application logic. |
| LocalStorage | Storing data in the browser. |
| Git and GitHub | Version control, issues and documentation. |
| GitHub Pages | Hosting the live application. |

There is no framework, build step, dependency, backend or external database.

## 6. Running the App and the Tests

The app uses JavaScript modules, which browsers do not load from a file opened by double-clicking. It needs a local web server:

1. Clone the repository: `git clone https://github.com/jaankollamaa/homefix.git`
2. Open the folder in Visual Studio Code.
3. Start the **Live Server** extension on `index.html`.

To run the tests, open `tests.html` through the same server. The page shows how many tests passed and failed. The tests do not change your saved data. GitHub Actions also runs them automatically on every push.

## 7. Limits

- Data stays in one browser on one device. It is not synchronized or encrypted, and it is only backed up if you export it yourself.
- Clearing the browser's site data deletes it. HomeFix is not secure cloud storage.
- Importing replaces all data; it does not merge two sets of records.
- Backups of damaged data are also kept in the browser, and restoring one is a manual job.
- If the same record is edited in two tabs, the last save wins.
- An open tab shows changes made in another tab only when it redraws.
- Leaving a page, or deleting or completing the record you are editing, closes the form without asking.
- The mobile layout was checked with mobile-sized screens in a desktop browser, not on a real phone.

## 8. Implementation Plan

The development was divided into nine stages.

### Phase 1 – Project Setup and Planning (done)
- Create the GitHub repository and write the project plan.
- Establish the folder structure and coding conventions.
- Define the data models and the application navigation.

### Phase 2 – User Interface (done)
- Create the main application layout with navigation between sections.
- Make the interface responsive for desktop and mobile screens.
- Add a custom visual style inspired by my portfolio site (dark navy with purple-to-blue accents) with a light and a dark theme.
- Add a Dev Diary page that displays the project's development log.

### Phase 3 – Appliance Management (done)
- Implement appliance registration, editing and deletion.
- Validate user input and confirm destructive actions.
- Save appliances in LocalStorage.

### Phase 4 – Maintenance Tracking (done)
- Create maintenance tasks and assign them to appliances.
- Set due dates and calculate upcoming and overdue status automatically.
- Mark tasks as completed and keep a history of completed tasks.

### Phase 5 – Repair History (done)
- Record appliance problems, troubleshooting steps, repair dates and costs.
- Associate repairs with appliances and display the repair history.

### Phase 6 – Dashboard (done)
- Calculate appliance and maintenance statistics from the saved data.
- Display overdue tasks, tasks due in the next 30 days and recent activity.

### Phase 7 – Data Persistence (done)
- Basic LocalStorage saving and loading was built together with Phase 3 and reused for maintenance tasks and repairs.
- Every saved record is checked when loaded. Damaged data is backed up in the browser and the app shows a warning.

### Phase 8 – Testing and Refinement (done)
- Test all features, form validation, status calculations and responsive layouts.
- Fix errors and unexpected behavior.
- Improve usability.

### Phase 9 – Finalization (done)
- Review the source code and complete the documentation with screenshots.
- Keep the published GitHub Pages version up to date.
- Prepare a portfolio description.

## 9. Completion Criteria

- [x] Users can add, edit and delete household appliances.
- [x] Users can create maintenance tasks and assign due dates.
- [x] Users can mark maintenance tasks as completed.
- [x] Users can record appliance repairs and associated costs.
- [x] The dashboard displays relevant appliance and maintenance information.
- [x] Application data is saved and remains available after refreshing the browser.
- [x] The application has a functional and user-friendly interface.
- [x] The application works on both desktop and mobile devices.
- [x] The main functionality has been tested and works as expected.
- [x] Project documentation is available in the GitHub repository.

## 10. Portfolio Description

**HomeFix** is a household maintenance and repair tracker that I built with plain HTML, CSS and JavaScript. It manages appliances, maintenance schedules and repair costs, shows what needs attention on a dashboard and stores everything in the browser. Working on it, I practised splitting an app into data, logic and view layers, handling dates and money correctly, protecting saved data from damage, writing automated tests and working with GitHub issues and branches.

## Future Improvements

These are not part of the initial scope but could be considered in future versions:

- User registration and authentication.
- Cloud-based data storage and synchronization.
- Uploading appliance manuals, receipts and invoices.
- Multiple household management.
- Automatic maintenance recommendations.

---

**Project:** HomeFix – Household Maintenance and Repair Tracker  
**Type:** Web Application  
**Status:** Complete
