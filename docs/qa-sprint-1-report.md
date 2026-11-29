Sprint 1 QA Testing Report

Tester: Majed Eyad Khamis Alladaa
Sprint: Sprint 1 (User Registration, Login and Logout)
Date: 29/11/2026

Environment:
- Backend: Node.js and Express on localhost:5000
- Database: PostgreSQL
- Frontend: React on localhost:5173

Test Cases Results:

1. User Registration (Story 1 - Issue #3)
- Test 1: Register with a new name, email, and valid password.
  Result: Pass - Account was created and saved in the database.
- Test 2: Register using an email that already exists.
  Result: Pass - System blocked the duplicate email and showed an error message.
- Test 3: Submit registration form with empty fields or short password.
  Result: Pass - Validation error prevented creating the account.

2. User Login and Logout (Story 2 - Issue #4)
- Test 4: Login with registered email and correct password.
  Result: Pass - Logged in successfully and redirected to home page.
- Test 5: Login with wrong password.
  Result: Pass - Login failed and showed invalid credentials message.
- Test 6: Click Logout button after logging in.
  Result: Pass - Session ended and user returned to guest view.

Summary:
All test cases for Story 1 and Story 2 passed without issues. Sprint 1 features are working properly and ready to close.