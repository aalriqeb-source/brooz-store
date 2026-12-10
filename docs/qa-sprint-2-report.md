# Sprint 2 – QA Testing Report

**Project:** Brooz Store  
**Sprint:** Sprint 2  
**Testing Status:** PASSED  
**Date:** December 10, 2026  
**Test Role:** Product Owner & QA Tester

## 1. Summary

Sprint 2 functional testing was completed successfully.

The backend APIs, database integration, product catalog, search, filtering, product details, and stock availability behavior were tested.

All executed test cases passed.

## 2. Test Environment

- Frontend: Next.js
- Backend: Node.js
- Database: PostgreSQL (Neon)
- Backend URL: `http://localhost:5000`
- Frontend URL: `http://localhost:3000`

## 3. Test Results

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC-01 | Display product categories | Four categories are displayed correctly | PASS |
| TC-02 | Display products | 16 products are returned and displayed | PASS |
| TC-03 | Search by product name | Matching products are displayed | PASS |
| TC-04 | Filter by size M | Products matching the selected size are displayed | PASS |
| TC-05 | Filter by maximum price | Only products within the selected price limit are displayed | PASS |
| TC-06 | Search for a non-existing product | No matching products message is displayed | PASS |
| TC-07 | View product details | Product image, name, description, price, and sizes are displayed | PASS |
| TC-08 | Check out-of-stock size | Unavailable size cannot be selected | PASS |

## 4. Detailed Observations

- All four categories were successfully retrieved from the database.
- The product API returned 16 products.
- Product search returned the expected matching result.
- Size and maximum-price filters worked correctly.
- Searching for a non-existing product displayed the localized message: "لا توجد منتجات متطابقة".
- Product details were displayed correctly.
- Size S for the formal men's shirt was marked as out of stock and could not be selected.

## 5. Backend Verification

The following endpoints were verified successfully:

- `GET /api/categories`
- `GET /api/products`

The backend successfully connected to the Neon PostgreSQL database and returned the seeded catalog data.

## 6. Final QA Result

**Overall Status: PASS**

All eight functional test cases listed in this report passed during manual testing.

Sprint 2 is functionally verified based on the executed test cases.