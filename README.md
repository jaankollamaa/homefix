# HomeFix – Household Maintenance and Repair Tracker

## Live Demo

- **Application:** [https://jaankollamaa.github.io/homefix/](https://jaankollamaa.github.io/homefix/)
- **Development diary:** [https://jaankollamaa.github.io/homefix/#diary](https://jaankollamaa.github.io/homefix/#diary)

## 1. Project Name

**HomeFix – Household Maintenance and Repair Tracker**

HomeFix is a web application designed to help users organize and manage household appliances, maintenance schedules and repair history.

## 2. Project Purpose

The purpose of HomeFix is to provide a centralized place where users can manage information about their household appliances and keep track of their maintenance.

Many households own several appliances, such as washing machines, dishwashers, refrigerators and ovens. However, information about their maintenance, repairs and purchase details is often scattered across different documents or simply forgotten.

HomeFix aims to solve this problem by allowing users to register appliances, document repairs, schedule maintenance tasks and keep a complete history for each appliance.

The main goal is to make household maintenance easier to organize and help users extend the lifespan of their appliances through better maintenance management.

## 3. Target Audience

The application is intended for:

- Homeowners who want to manage their household appliances.
- People living in apartments who want to keep track of maintenance.
- Tenants who want to document appliance conditions and repairs.
- Landlords who manage appliances in rental properties.
- Anyone who wants to organize household maintenance information in one place.

## 4. Functionality

The application will include the following features:

### 4.1 Appliance Management
- Add new household appliances.
- Enter appliance names, brands, models and purchase dates.
- View a list of registered appliances.
- Edit or delete appliance information.

### 4.2 Maintenance Tracking
- Create maintenance tasks for individual appliances.
- Set maintenance descriptions and due dates.
- View upcoming and overdue maintenance tasks.
- Mark maintenance tasks as completed.

### 4.3 Repair History
- Record appliance problems and malfunctions.
- Add descriptions of repairs and troubleshooting activities.
- Record repair dates and associated costs.
- View previous repair records.

### 4.4 Dashboard
- Display the total number of registered appliances.
- Show upcoming maintenance tasks.
- Highlight overdue maintenance tasks.
- Display recently completed repairs and maintenance activities.

### 4.5 Data Storage
- Save appliance information and maintenance records.
- Retrieve previously saved information.
- Ensure that data remains available after refreshing or reopening the application.

## 5. Technologies

The following technologies and tools are planned for the development:

| Technology | Purpose |
|---|---|
| HTML | Creating the structure of the application. |
| CSS | Styling and designing the user interface. |
| JavaScript | Implementing application functionality and logic. |
| LocalStorage | Storing user data locally in the browser. |
| Git | Tracking changes and managing source code versions. |
| GitHub | Hosting the source code and project documentation. |
| Visual Studio Code | Development environment. |

The initial version will use HTML, CSS and JavaScript without requiring a backend server or external database.

LocalStorage will be used to save information directly in the browser.

LocalStorage keeps data only in one browser on one device. It is not encrypted, not backed up, and the data is lost if the user clears the browser's site data. For this reason, HomeFix is not a secure cloud storage solution.

## 6. Implementation Plan

The development is divided into nine stages. Stages marked "done" are finished.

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

### Phase 7 – Data Persistence (partly done)
- Basic LocalStorage saving and loading was built together with Phase 3 and reused for maintenance tasks and repairs.
- Remaining: review how missing or corrupted data is handled for every record type, and test persistence thoroughly.

### Phase 8 – Testing and Refinement (planned)
- Test all features, form validation, status calculations and responsive layouts.
- Fix errors and unexpected behavior.
- Improve usability.

### Phase 9 – Finalization (planned)
- Review the source code and complete the documentation with screenshots.
- Keep the published GitHub Pages version up to date.
- Prepare a portfolio description.

## 7. Completion Criteria

The project will be considered complete when the following requirements are met:

- [x] Users can add, edit and delete household appliances.
- [x] Users can create maintenance tasks and assign due dates.
- [x] Users can mark maintenance tasks as completed.
- [x] Users can record appliance repairs and associated costs.
- [x] The dashboard displays relevant appliance and maintenance information.
- [ ] Application data is saved and remains available after refreshing the browser.
- [ ] The application has a functional and user-friendly interface.
- [ ] The application works on both desktop and mobile devices.
- [ ] The main functionality has been tested and works as expected.
- [ ] Project documentation is available in the GitHub repository.

## Future Improvements

If development continues beyond the initial version, the following features could be considered:

- User registration and authentication.
- Cloud-based data storage and synchronization.
- Data export and import for backups.
- Recurring maintenance tasks (for example every three months).
- Warranty expiration reminders.
- Uploading appliance manuals, receipts and invoices.
- Multiple household management.
- Automatic maintenance recommendations.

These improvements are not part of the initial project scope but could be considered in future versions.

---

**Project:** HomeFix – Household Maintenance and Repair Tracker  
**Type:** Web Application  
**Status:** In development