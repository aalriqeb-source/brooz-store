# Sprint 2 Plan - Brooz E-Commerce Store

## Sprint Information
Sprint Number: 2
Duration: 2 weeks (Weeks 5-6)
Team Capacity: 19.2 hours (~20 hours / 11 story points)

## Sprint Goal
Build the multi-category product catalog, enable users to browse, filter, and search products by keyword, and display full product details with real-time stock availability.

## Selected User Stories

### Story 3: Browse & Filter Multi-Category Catalog (5 points)
Assigned to: Abdulrazeq Mohammad (Backend) & Yaseen (Frontend)
Priority: Must-Have
Description: As a Guest Visitor or Online Shopper, I want to browse products across four departments (Men's Clothing, Women's Clothing, Accessories, and Home Goods) and filter them by category, size, and price range, so that I can quickly find items that match my preferences and budget.
Tasks:
- [ ] Create product, category, and size/inventory schema and migration in Prisma - Abdulrazeq Mohammad
- [ ] Build GET /api/products endpoint with category, size, and max price query filters - Abdulrazeq Mohammad
- [ ] Seed sample products for all four departments into PostgreSQL - Abdulrazeq Mohammad
- [ ] Design and build the storefront catalog grid and department navigation - Yaseen
- [ ] Build filter sidebar (size, price range) and "Clear Filters" button - Yaseen
- [ ] Write unit and API tests for catalog browsing and filtering - Abdulrazeq Ahmad & Majed
Acceptance Criteria:
1. Given I am on the storefront, when I select one of the four departments (Men's Clothing, Women's Clothing, Accessories, or Home Goods), then only products belonging to that department are displayed with their image, title, and price.
2. Given I am viewing a product listing page, when I apply filters for a specific size (e.g., M, L) and a maximum price, then the product grid updates to show only items matching all selected criteria.
3. Given I apply a combination of filters that matches zero products, when the results load, then I see a "No products match your selected filters" message along with a "Clear Filters" button.

### Story 4: Search Products by Keyword (3 points)
Assigned to: Abdulrazeq Mohammad (Backend) & Yaseen (Frontend)
Priority: Must-Have
Description: As a Guest Visitor or Online Shopper, I want to search for products by name or keyword in the search bar, so that I can locate a specific item without browsing through multiple categories.
Tasks:
- [ ] Add keyword search support to GET /api/products?search=keyword endpoint - Abdulrazeq Mohammad
- [ ] Build search bar component in the navigation header - Yaseen
- [ ] Connect search bar to backend API and handle empty/no-results states - Yaseen
- [ ] Write unit and API tests for keyword search - Abdulrazeq Ahmad & Abdulrazeq Mohammad
Acceptance Criteria:
1. Given I am on any store page, when I type a product keyword (e.g., "Jacket" or "Watch") into the search bar and submit, then I see a list of all matching products across departments.
2. Given I search for a keyword with no matching items, when the search completes, then I see a "No results found for [keyword]" message.
3. Given the search bar is empty, when I click the search icon, then the search does not submit an empty query.

### Story 5: View Product Details & Real-Time Stock Availability (3 points)
Assigned to: Abdulrazeq Mohammad (Backend) & Yaseen (Frontend)
Priority: Must-Have
Description: As a Guest Visitor or Online Shopper, I want to view a product's full description, images, price, and available sizes with real-time stock status, so that I can make an informed decision before adding the item to my cart.
Tasks:
- [ ] Build GET /api/products/:id endpoint returning product details and stock per size - Abdulrazeq Mohammad
- [ ] Design and build the product details page UI (images, description, price, size selector) - Yaseen
- [ ] Display "Out of Stock" disabled state for zero-quantity sizes and low-stock alert (< 5 units) - Yaseen
- [ ] Write unit and API tests for product details and stock status - Majed & Abdulrazeq Mohammad
Acceptance Criteria:
1. Given I click on any product card in the catalog, when the product details page loads, then I see the product name, department, price, detailed description, images, and selectable size/variant options.
2. Given a specific size of a product has 0 units in stock, when I view that product page, then that size option is visually marked as "Out of Stock" and disabled from selection.
3. Given a product has low stock (fewer than 5 units left), when I select that size, then I see a stock indicator (e.g., "Only 3 left in stock").

## Team Capacity Breakdown
- Abdulrazeq Mohammad (Backend & Database): ~6 hours (Prisma schema, seed data, product/search/filter APIs)
- Yaseen (Frontend): ~6 hours (Catalog UI, filters, search bar, product details page)
- Abdulrazeq Ahmad (Scrum Master & Testing): ~4 hours (GitHub board updates, PR reviews, API/unit tests)
- Majed (Product Owner & QA): ~4 hours (Acceptance criteria verification, test cases, backlog refinement)
Total: 20 hours (within capacity)

## Definition of Done
A story is considered done when:
- [ ] All tasks are completed
- [ ] All acceptance criteria are met
- [ ] Unit and integration tests are written and passing (minimum 70% coverage)
- [ ] Code is reviewed by at least one team member via Pull Request
- [ ] Merged to the main branch without conflicts
- [ ] Verified by the Product Owner (Majed)

## Weekly Schedule & Standups
Daily Standups: Monday, Wednesday, Friday at 8:00 PM (15 minutes max via WhatsApp call).
Each member answers:
1. What did I complete since the last standup?
2. What will I work on next?
3. Are there any blockers?

Sprint Review: Last Thursday of the sprint at 7:00 PM (live demo of catalog browsing, filtering, search, and product details).
Sprint Retrospective: Right after Sprint Review at 8:00 PM (discuss what went well and what to improve for Sprint 3).

## Risks and Mitigation
- Risk 1: Slow database queries when combining multiple filters and keyword search.
  Mitigation: Use clean Prisma query filters and test with realistic sample data early.
- Risk 2: Merge conflicts when editing shared catalog and navigation components.
  Mitigation: Use separate feature branches (feature/catalog, feature/search, feature/product-details) and review PRs within 24 hours.
- Risk 3: Exams or university workload affecting team capacity.
  Mitigation: Communicate early on WhatsApp and rebalance tasks during standups.

Prepared by: Abdulrazeq Ahmad Abdulrazeq Alriqeb (Scrum Master)
Date: 18/12/2026
Approved by: Majed, Abdulrazeq Ahmad, Abdulrazeq Mohammad, Yaseen
