# Sprint 1 Plan

## Sprint Information
Sprint Number: 1
Duration: 2 weeks
Start Date: 2026-11-15
End Date: 2026-11-29
Team Capacity: 20 hours (13-15 story points)

## Sprint Goal
Set up the project structure and PostgreSQL database, and allow users to register and log in to their Brooz Store accounts.

## Selected User Stories

### Story 1: Project Setup and Configuration
Points: 2
Assigned to: Whole Team (Lead: Abdulrazeq Mohammad)
Priority: Must-Have
Description: Set up the project folders, development environment, and PostgreSQL database connection.
Tasks:
- Set up frontend (React + Tailwind) and backend (Node.js + Express) folders
- Connect PostgreSQL database and set up tables
- Set up GitHub repository, branches, and Sprint Board
- Write setup instructions in README.md

### Story 2: User Registration
Points: 5
Assigned to: Abdulrazeq Mohammad (Backend) and Yaseen (Frontend)
Priority: Must-Have
Description: As a visitor, I want to register an account using my name, email, and password so that I can use the store.
Tasks:
- Create User table in PostgreSQL
- Build POST /api/auth/register endpoint with password hashing
- Build the registration page UI and check inputs
- Connect registration form to backend API
- Test the registration flow

### Story 3: User Login and Logout
Points: 3
Assigned to: Abdulrazeq Mohammad (Backend) and Yaseen (Frontend)
Priority: Must-Have
Description: As a registered user, I want to log in with my email and password and log out safely.
Tasks:
- Build POST /api/auth/login endpoint with JWT token
- Build login page UI and logout button
- Save user token in frontend and protect pages
- Test login and logout flows

## Team Capacity Breakdown (Total: 20 Hours)
- Abdulrazeq Mohammad (Backend and Database): Database setup, register and login APIs - 6 hours
- Yaseen (Frontend Developer): Project UI setup, register and login pages - 6 hours
- Abdulrazeq Ahmad (Scrum Master): GitHub setup, Sprint Board, PR reviews and documentation - 4 hours
- Majed (Product Owner / QA Testing): Checking acceptance criteria, testing and QA report - 4 hours
Total: 20 hours (10 story points - within capacity)
