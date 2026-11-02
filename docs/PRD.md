# Project Requirement Document (PRD)

## LastCall — *Use It Before You Lose It*
**Personal Expiration Tracker Web Application**

---

### Document Information
- **Project Name:** LastCall — Use It Before You Lose It
- **Document Version:** 1.0.0
- **Document Status:** Approved / Ready for Development
- **Target Release:** MVP (Phase 1)
- **Author:** Product & Architecture Team

---

## 1. Executive Summary & Project Overview

**LastCall** is a modern, lightweight, privacy-first personal expiration tracker web application. It enables everyday consumers to log, monitor, and manage expiration dates for their household goods, groceries, cosmetics, skincare items, and medicines. 

By delivering actionable visibility into product lifecycles through clear visual cues and status grouping, LastCall prevents preventable household waste, saves consumers money, and eliminates the guesswork behind perishable goods.

Built as a single-page application using React, JavaScript, and CSS with client-side `localStorage`, LastCall eliminates setup friction—requiring no user registration, no server-side database, and zero external API dependencies.

---

## 2. Background and Problem Statement

### 2.1 The Problem
In modern households, consumers regularly purchase perishable and date-sensitive items across diverse categories:
- **Food & Beverages:** Pantry items, dairy, sauces, snacks, and frozen goods frequently go unnoticed in cupboards and refrigerators until they spoil.
- **Skincare & Cosmetics:** Products degrade after opening (Period After Opening / PAO) and have strict shelf lives. Using expired cosmetics can cause skin irritation, bacterial breakout, or reduced efficacy.
- **Medicines & First Aid:** Over-the-counter medications, ointments, eye drops, and vitamins expire quietly in medicine cabinets, posing safety concerns when needed during emergencies.
- **Household Goods:** Cleaning chemicals, batteries, and specialized detergents lose potency past their expiration dates.

### 2.2 Why Existing Solutions Fall Short
1. **High Friction:** Many existing inventory apps require tedious account creation, subscription plans, cloud logins, or continuous internet access.
2. **Cluttered & Over-Engineered:** Enterprise-focused pantry trackers are often bloated with unnecessary features like barcode databases, receipt scanning, and heavy social feeds that slow down casual use.
3. **Privacy Concerns:** Users are increasingly reluctant to upload personal purchasing and medication habits to remote third-party databases.
4. **Lack of Clear Urgency Visuals:** Standard spreadsheet or generic note-taking tools fail to highlight upcoming expiry dates in an intuitive, glanceable manner.

### 2.3 The LastCall Opportunity
LastCall provides an immediate, zero-friction utility: open the browser, quickly add an item, and instantly see what needs to be used today, this week, or before it is too late.

---

## 3. Project Objectives

1. **Zero-Friction Access:** Provide instant utility with zero signup, onboarding screens, or configuration.
2. **Effective Waste Reduction:** Clearly surface items reaching the end of their shelf life through automated visual status indicators (Safe, Expiring Soon, Expired).
3. **Intuitive Categorization:** Support multi-category item management covering groceries, cosmetics, medicines, and household products.
4. **Seamless Local Experience:** Rely 100% on browser `localStorage` for complete user privacy and instant offline-ready performance.
5. **Responsive, Calming Interface:** Deliver a clean, minimal design combining earthy, calming tones (Cream, Sage Green) with high-visibility callouts (Accent Orange) that render smoothly across mobile and desktop devices.

---

## 4. Target Users & Personas

### 4.1 Target Audience
The target audience encompasses everyday consumers and household managers looking for an uncomplicated way to keep track of their personal belongings and perishable products.

### 4.2 User Personas

#### Persona A: Sarah — The Skincare & Beauty Enthusiast
- **Profile:** 27 years old, owns numerous serums, sunscreens, and creams.
- **Pain Point:** Cannot remember when each bottle was opened or when it expires; frequently discards half-full high-end skincare bottles due to uncertainty.
- **Needs:** Needs to record the "Opened Date" alongside the official expiration date and view products expiring within the next 30 days.

#### Persona B: David — The Pantry & Household Organizer
- **Profile:** 34 years old, cooks at home, manages household groceries and first-aid supplies.
- **Pain Point:** Forgets items tucked in the back of the pantry; discovers expired canned goods and emergency medicines months past their validity.
- **Needs:** A quick dashboard showing total items and a priority list of what needs to be consumed this week.

---

## 5. Scope, Constraints, and Limitations

### 5.1 In-Scope (MVP)
- Interactive Dashboard with real-time summary statistics (Total, Expiring Soon, Expired).
- "Add New Item" modal/form with validation.
- "My Inventory" view with comprehensive item list and detailed cards/table rows.
- Dynamic Expiry Alerts and status grouping (Safe, Expiring Soon, Expired).
- Real-time search by keyword and category/status filtering.
- Multi-parameter sorting (by expiration date ascending/descending, date added, alphabetical).
- Edit and Delete item capabilities with confirmation.
- 100% Client-side data persistence via `localStorage`.
- Fully responsive layout (desktop sidebar, mobile drawer/bottom navigation).

### 5.2 Out-of-Scope (Non-Goals for Current Release)
- User authentication, login, or multi-user accounts.
- Cloud database synchronization or multi-device real-time sync.
- Native device push notifications (SMS, email, Web Push API, or OS background alerts).
- External product/barcode database lookups.
- Camera barcode scanning.

### 5.3 Important Medical & Legal Disclaimer
> **Medical Disclaimer:** The medicine tracking feature in LastCall is strictly an informational logging and personal reminder tool. It does **not** constitute medical advice, clinical recommendation, or pharmaceutical guidance. Users are instructed to consult licensed healthcare professionals or official packaging guidelines for safety instructions regarding medication usage past or near expiration dates.

---

## 6. Functional Requirements

### 6.1 FR-1: Dashboard & Metrics Summary
- **FR-1.1:** The application must display an overview dashboard upon launch.
- **FR-1.2:** The dashboard must show three high-level metric cards:
  - **Total Items:** Count of all active stored items.
  - **Expiring Soon:** Count of items whose expiration date is within the next 7 days (including today).
  - **Expired:** Count of items whose expiration date is strictly earlier than the current date.
- **FR-1.3:** Clicking a metric card must filter the inventory view to show the corresponding items.
- **FR-1.4:** The dashboard must feature a dedicated "Urgent Attention" section displaying the top items expiring soonest.

### 6.2 FR-2: Add New Item
- **FR-2.1:** Users can trigger an "Add Item" action via a prominent button located in the navigation header/sidebar and dashboard.
- **FR-2.2:** The form must capture the following fields:
  | Field Name | Type | Requirement | Constraints / Options |
  | :--- | :--- | :--- | :--- |
  | **Item Name** | Text input | Required | 1–100 characters, trimmed of whitespace |
  | **Category** | Dropdown / Select | Required | Predefined list: *Food & Beverage*, *Skincare & Cosmetics*, *Medicine & Health*, *Household*, *Other* |
  | **Expiration Date** | Date picker | Required | Standard ISO date format (`YYYY-MM-DD`) |
  | **Opened Date** | Date picker | Optional | Cannot be later than today's date or expiration date |
  | **Notes / Remarks** | Textarea | Optional | Max 250 characters (e.g., storage location, PAO 6M, batch info) |
- **FR-2.3:** Client-side validation must ensure required fields are completed and dates are logically valid before saving.
- **FR-2.4:** Upon submission, the record is immediately committed to `localStorage` and the view updates reactively.

### 6.3 FR-3: Inventory Management ("My Inventory")
- **FR-3.1:** Display a comprehensive list of all stored items in a responsive grid or structured table.
- **FR-3.2:** Each item display card/row must clearly present:
  - Item name and category badge.
  - Expiry date formatted for readability (e.g., `Nov 12, 2026`).
  - Remaining days calculation (e.g., "Expires in 3 days", "Expired 2 days ago", "Expires today").
  - Status indicator badge (Safe, Expiring Soon, Expired).
  - Opened date (if provided).
  - Notes snippet (if provided).
  - Quick action buttons: Edit and Delete.
- **FR-3.3:** When inventory is empty, a clean empty-state graphic and prompt to "Add Your First Item" must be displayed.

### 6.4 FR-4: Expiry Alerting & Status Logic
- **FR-4.1:** The system must automatically evaluate item status relative to the current local date (`Today` at `00:00:00`):
  - **Expired:** `Expiration Date < Today` $\rightarrow$ Highlighted with Alert Red/Crimson badge.
  - **Expiring Soon:** `Today <= Expiration Date <= (Today + 7 Days)` $\rightarrow$ Highlighted with Accent Orange badge.
  - **Safe / Good:** `Expiration Date > (Today + 7 Days)` $\rightarrow$ Highlighted with Sage Green badge.
- **FR-4.2:** In-app visual alerts must be visible directly on the dashboard and inventory items without requiring native notifications.

### 6.5 FR-5: Search, Filter, and Sort
- **FR-5.1 (Search):** Real-time text search input filtering items by name or notes (case-insensitive substring match).
- **FR-5.2 (Filter by Category):** Dropdown or chip filter allowing selection of *All Categories* or specific categories (*Food & Beverage*, *Skincare & Cosmetics*, *Medicine & Health*, *Household*, *Other*).
- **FR-5.3 (Filter by Status):** Filter items by *All*, *Expiring Soon*, *Expired*, or *Safe*.
- **FR-5.4 (Sorting):** Sort options available to user:
  - Expiration Date: Nearest first (Ascending) — *Default*
  - Expiration Date: Furthest first (Descending)
  - Date Added: Newest first
  - Item Name: Alphabetical (A to Z)

### 6.6 FR-6: Edit and Delete Item
- **FR-6.1 (Edit):** Users can edit any existing item. The edit modal prepopulates current values and commits changes back to `localStorage`.
- **FR-6.2 (Delete):** Users can delete an individual item. A confirmation dialog/modal must prompt the user before permanent deletion.
- **FR-6.3:** After deletion, the UI and dashboard statistics must update immediately.

### 6.7 FR-7: Local Storage Persistence & Data Integrity
- **FR-7.1:** All data must be saved under a dedicated key (`lastcall_inventory_v1`) in the browser's `localStorage`.
- **FR-7.2:** Data structure must follow a clean JSON schema with unique identifiers (UUID or timestamp-based IDs).
- **FR-7.3:** The application must handle storage initialization, reading, and edge cases (e.g., empty storage, corrupted storage data) gracefully without crashing.

---

## 7. Non-Functional Requirements (NFR)

### 7.1 Performance & Efficiency
- **NFR-1.1:** First Contentful Paint (FCP) must load under 1.5 seconds on standard broadband/4G connections.
- **NFR-1.2:** Search and filtering must execute instantly in-memory (< 50ms) for datasets up to 1,000 items.
- **NFR-1.3:** Zero network overhead during regular operation because all operations are handled client-side.

### 7.2 Usability & User Experience (UX)
- **NFR-2.1:** Zero learning curve; key actions (Add, Search, Filter) must be discoverable within 5 seconds of viewing the interface.
- **NFR-2.2:** Form inputs must provide clear error feedback if required fields are omitted.
- **NFR-2.3:** Provide clear empty states and visual feedback on user actions (e.g., success toast upon item creation or deletion).

### 7.3 Responsiveness & Compatibility
- **NFR-3.1:** 100% responsive across standard screen resolutions:
  - Mobile: 320px – 767px
  - Tablet: 768px – 1023px
  - Desktop: 1024px and above
- **NFR-3.2:** Touch targets on mobile must have a minimum size of 44x44px.
- **NFR-3.3:** Compatible with evergreen modern browsers: Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge.

### 7.4 Privacy & Security
- **NFR-4.1:** 100% client-side privacy. No user tracking, no third-party cookies, no remote logging of inventory data.
- **NFR-4.2:** Data remains entirely in the user's local browser sandbox.

---

## 8. User Flow & Journey

### 8.1 Primary User Flow Diagram

```mermaid
flowchart TD
    Start([User opens LastCall Website]) --> CheckData{Check localStorage}
    CheckData -->|No data found| ShowEmpty[Display Dashboard with 0 counts & Empty State prompt]
    CheckData -->|Data exists| LoadData[Parse items & Calculate Expiry Statuses]
    
    ShowEmpty --> AddAction[Click '+ Add New Item']
    LoadData --> ShowDashboard[Render Dashboard Metrics & Inventory List]
    
    ShowDashboard --> AddAction
    ShowDashboard --> SearchFilter[Type in Search bar / Select Category Filter / Sort]
    ShowDashboard --> ItemAction{Select Item Action}
    
    AddAction --> OpenModal[Open Add Item Modal]
    OpenModal --> FillForm[Fill Name, Category, Expiry Date, Opened Date, Notes]
    FillForm --> ValidateForm{Validate Form Input}
    ValidateForm -->|Errors present| ShowValidationErrors[Display inline validation errors]
    ShowValidationErrors --> FillForm
    ValidateForm -->|Valid| SaveLocal[Commit item to localStorage]
    SaveLocal --> CloseModal[Close Modal & Show Success Toast]
    CloseModal --> UpdateUI[Recompute metrics & re-render view]
    UpdateUI --> ShowDashboard
    
    SearchFilter --> FilteredList[Update Inventory View dynamically]
    
    ItemAction -->|Edit Item| EditModal[Open Edit Modal with existing data]
    EditModal --> UpdateLocal[Update item in localStorage]
    UpdateLocal --> UpdateUI
    
    ItemAction -->|Delete Item| ConfirmDelete{Confirm Deletion Modal}
    ConfirmDelete -->|Confirm| RemoveItem[Remove from localStorage]
    ConfirmDelete -->|Cancel| ShowDashboard
    RemoveItem --> UpdateUI
```

### 8.2 Key Journey Descriptions
1. **First-Time User Journey:** Open app $\rightarrow$ See welcome dashboard with zeroed stats $\rightarrow$ Click "Add Item" $\rightarrow$ Save first item $\rightarrow$ See dashboard metrics immediately update.
2. **Daily Inspection Journey:** Open app $\rightarrow$ Glance at "Expiring Soon" count $\rightarrow$ Review top urgent items $\rightarrow$ Use or discard item $\rightarrow$ Delete or update item record.
3. **Pantry Audit Journey:** Filter by "Food & Beverage" $\rightarrow$ Sort by Expiry Date (Ascending) $\rightarrow$ Review all groceries in order of upcoming expiry.

---

## 9. UI/UX Design Specifications

### 9.1 Design Philosophy
- **Aesthetic:** Modern, minimalist, clean, warm, and comforting.
- **Emotion:** Reducing household anxiety and guilt associated with wasted goods by providing an organized, calm, and reassuring environment.
- **Clarity over Complexity:** High contrast for dates, prominent status chips, and readable typography.

### 9.2 Color System & Palette

| Token Name | Hex Code | Usage Description |
| :--- | :--- | :--- |
| **Cream Base (Background)** | `#FDFBF7` | Overall app background, calm and paper-like |
| **Surface / Card White** | `#FFFFFF` | Cards, modals, containers, and table rows |
| **Sage Green (Primary)** | `#60725B` | Primary buttons, active tabs, brand accents, safe status |
| **Sage Light (Secondary)** | `#E9EFE7` | Badge background for safe items, hover states |
| **Accent Orange (Warning)** | `#E07A5F` | "Expiring Soon" badges, priority alert banners, highlights |
| **Orange Light** | `#FDF0EC` | Background for expiring soon alert cards/chips |
| **Alert Red (Expired)** | `#C84B31` | "Expired" status badges, delete confirmation buttons |
| **Text Primary** | `#2B2D42` | Main headings, body text, strong visual contrast |
| **Text Muted** | `#6C757D` | Secondary labels, timestamps, placeholders |
| **Border / Divider** | `#E5E0D8` | Subtle card borders, dividers, input borders |

### 9.3 Layout & Structural Breakdown

#### Desktop View ($\ge$ 1024px)
- **Left Sidebar:** Fixed navigation panel containing:
  - LastCall logo and brand tagline.
  - Navigation links: *Dashboard*, *My Inventory*, *Expiring Soon*, *Categories*.
  - Permanent "+ Add New Item" primary call-to-action button.
  - Brief medical disclaimer note at the bottom.
- **Main Content Area:**
  - **Top Bar:** Quick search bar and current date display.
  - **Metrics Row:** 3 cards (Total Items, Expiring Soon, Expired).
  - **Filter & Sort Toolbar:** Category dropdown, status tabs, sort selector.
  - **Inventory List/Grid:** Interactive product cards or structured table with quick edit/delete actions.

#### Mobile View (< 768px)
- **Top Header:** Compact brand logo, quick date, and collapsible menu or search toggle.
- **Floating Action Button (FAB) or Header CTA:** Prominent `+` button for adding items.
- **Metrics Carousel / 3-Column Strip:** Compact counters for Total, Soon, Expired.
- **Item Cards:** Vertical stack of touch-friendly cards showing status badges, item name, category, and days remaining.
- **Bottom Navigation Bar:** One-tap navigation between *Dashboard*, *Inventory*, *Alerts*, and *Add*.

### 9.4 Typography
- **Heading Font:** Clean, modern Sans-Serif (e.g., `Plus Jakarta Sans`, `Inter`, or system fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto`).
- **Body Font:** High legibility sans-serif with comfortable line height (1.5).
- **Scale:**
  - H1 / Page Titles: 24px–28px (Bold)
  - H2 / Section Titles: 18px–20px (Semi-Bold)
  - Body Text: 14px–16px (Regular)
  - Badges / Microcopy: 11px–12px (Medium / Semi-Bold)

---

## 10. Technology Stack & Architecture

### 10.1 Architecture Overview
LastCall is structured as a pure client-side Single Page Application (SPA). All state is held in React application state and synchronized with the browser's `localStorage` engine.

```
+-------------------------------------------------------------+
|                        Browser View                         |
|  +--------------------+  +-------------------------------+  |
|  |  Sidebar / Nav     |  | Header & Search Controls      |  |
|  +--------------------+  +-------------------------------+  |
|                          | Statistics Cards (Metrics)    |  |
|                          +-------------------------------+  |
|                          | Inventory List / Cards / Grid |  |
|                          +-------------------------------+  |
+-------------------------------------------------------------+
                               |
                   [React State Hooks / Context]
                               |
               +---------------+---------------+
               |                               |
       [Date Calculator]            [LocalStorage Sync Engine]
  (Calculates Expiring / Expired)              |
                                    [Browser localStorage]
```

### 10.2 Technology Selection
- **Core Framework:** React 18+ (JavaScript / JSX)
- **Styling:** Vanilla CSS3 with CSS Custom Properties (Variables) or Modern Modular CSS (no heavy CSS framework dependencies to ensure fast loading and complete aesthetic control).
- **Icons:** SVG icon set (e.g., Lucide React or inline lightweight SVGs).
- **Date Handling:** Native JavaScript `Date` APIs with custom lightweight utility functions (avoids hefty date library bundle sizes).
- **Persistence:** Browser `window.localStorage` API.

### 10.3 Data Schema (`localStorage`)
Data will be stored under the key `lastcall_inventory_v1` as a JSON string array of items:

```json
[
  {
    "id": "item_1730559600000_abc123",
    "name": "Organic Almond Milk",
    "category": "Food & Beverage",
    "expiryDate": "2026-11-06",
    "openedDate": "2026-11-01",
    "notes": "Keep refrigerated on top shelf",
    "createdAt": "2026-11-02T14:30:00.000Z",
    "updatedAt": "2026-11-02T14:30:00.000Z"
  }
]
```

---

## 11. Success Criteria & Acceptance Criteria

### 11.1 Acceptance Criteria
| ID | Criteria | Validation Method |
| :--- | :--- | :--- |
| **AC-01** | The application loads cleanly without console errors or blank screens. | Browser DevTools inspection. |
| **AC-02** | User can add an item with required fields (Name, Category, Expiry Date). | Form submission test; item appears in list. |
| **AC-03** | Dashboard metrics accurately compute Total, Expiring Soon ($\le 7$ days), and Expired ($< 0$ days). | Test with past, near-future, and far-future dates. |
| **AC-04** | Refreshing the web page preserves all stored items and statuses. | Page refresh verification on `localStorage`. |
| **AC-05** | User can edit an existing item, and changes persist correctly. | Edit form verification. |
| **AC-06** | User can delete an item after confirming in a confirmation dialog. | Deletion test; record removed from list and storage. |
| **AC-07** | Search input filters list in real-time as the user types. | Dynamic typing test. |
| **AC-08** | Category filter and status filters correctly isolate items. | Multi-filter interaction test. |
| **AC-09** | Layout renders seamlessly on both mobile (375px) and desktop (1280px). | Responsive viewport testing. |
| **AC-10** | Prominent medical disclaimer is visible within the application interface. | Visual UI audit. |

### 11.2 Qualitative Success Metrics
- **Clarity:** First-time users understand item urgency within 3 seconds of looking at the inventory.
- **Convenience:** Adding a new item takes fewer than 15 seconds.
- **Reliability:** Zero data loss during regular browsing sessions within the same browser profile.

---

## 12. Future Roadmap (Post-MVP Considerations)

- **Phase 2 (Data Portability):** Export inventory to JSON/CSV and Import from file backup.
- **Phase 3 (Customization):** User-defined custom categories and customizable alert thresholds (e.g., alert 3 days or 14 days before expiry).
- **Phase 4 (PWA Offline Capability):** Progressive Web App (PWA) manifest and service worker support for home-screen installation.
- **Phase 5 (Smart Scanning):** Optional client-side barcode scanning or OCR receipt reading.

---
*End of Project Requirement Document.*
