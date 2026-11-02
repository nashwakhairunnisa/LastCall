# Implementation Plan: LastCall — *Use It Before You Lose It*

**Document Version:** 1.0.0  
**Status:** Approved for Implementation  
**Target Release:** MVP Phase 1  
**Architecture:** Single Page Application (SPA) — React, Vanilla CSS, LocalStorage  

---

## 1. Technology Stack and Project Architecture

### 1.1 Technology Stack Selection
The application is deliberately engineered as a lightweight, zero-backend, client-side Single Page Application (SPA). This eliminates hosting infrastructure complexity, database costs, latency, and third-party data privacy risks.

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Runtime & Framework** | **React 18+** (JavaScript / JSX) | Declarative UI, component reusability, reactive state hooks, strong ecosystem. |
| **Build & Dev Tooling** | **Vite** | Instant Hot Module Replacement (HMR), lightweight build output, minimal bundle size, modern ESM support. |
| **Styling** | **Modern CSS3 (Custom Properties & Modular Styles)** | Clean aesthetics, zero CSS-in-JS runtime overhead, maintainable design tokens (colors, spacing, shadows). |
| **Icons** | **Lucide React** (or lightweight SVG system) | Clean, consistent, tree-shakeable minimalist icons suitable for the modern aesthetic. |
| **Persistence** | **Browser `localStorage` API** | 100% private, instant zero-latency retrieval, offline-capable, zero server overhead. |
| **Date Utilities** | **Custom Pure JavaScript Date Engine** | Native Date arithmetic normalized to local midnight; avoids heavy 70kB+ external libraries (Moment/date-fns). |

---

### 1.2 System Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                                  USER BROWSER                                     |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |                             PRESENTATION LAYER                              |  |
|  |                                                                             |  |
|  |   [App Shell / Layout]                                                      |  |
|  |     ├── Sidebar (Desktop) / Bottom Navigation (Mobile)                      |  |
|  |     ├── Top Header (Date, Search Bar, Global Action)                        |  |
|  |     └── Medical Disclaimer Banner                                           |  |
|  |                                                                             |  |
|  |   [View Components]                                                         |  |
|  |     ├── Dashboard View (Metrics Summary, Urgent Expiring Items Carousel)    |  |
|  |     ├── Inventory View (Filter Bar, Sort Controls, Cards / Table Grid)      |  |
|  |     └── Modals (Item Form Modal [Add/Edit], Delete Confirmation Dialog)     |  |
|  +-----------------------------------------------------------------------------+  |
|                                       ▲                                           |
|                                       │ State Subscriptions & Actions             |
|                                       ▼                                           |
|  +-----------------------------------------------------------------------------+  |
|  |                           STATE & APPLICATION LAYER                         |  |
|  |                                                                             |  |
|  |   [InventoryContext & Custom Hooks]                                         |  |
|  |     ├── State: items[], activeFilter, activeCategory, searchQuery, sortBy  |  |
|  |     ├── Actions: addItem(), updateItem(), deleteItem(), setFilter()         |  |
|  |     └── Derived State: metrics (Total, Expiring, Expired), filteredItems[] |  |
|  +-----------------------------------------------------------------------------+  |
|                     ▲                                     ▲                       |
|                     │                                     │                       |
|                     ▼                                     ▼                       |
|  +--------------------------------------+   +----------------------------------+  |
|  |            DOMAIN UTILITIES          |   |       DATA PERSISTENCE LAYER     |  |
|  |                                      |   |                                  |  |
|  |   [dateUtils.js]                     |   |   [storageService.js]            |  |
|  |     ├── normalizeDate()              |   |     ├── getInventory()           |  |
|  |     ├── calculateDaysRemaining()     |   |     ├── saveInventory()          |  |
|  |     ├── getExpiryStatus()            |   |     ├── seedSampleData()         |  |
|  |     └── formatDateDisplay()          |   |     └── handleStorageErrors()    |  |
|  |                                      |   +----------------------------------+  |
|  |   [filterSortUtils.js]               |                     │                   |
|  |     ├── filterByKeywordAndCategory() |                     ▼                   |
|  |     └── sortItems()                  |            [Browser localStorage]       |
|  +--------------------------------------+           Key: lastcall_inventory_v1   |
+-----------------------------------------------------------------------------------+
```

---

## 2. Recommended Folder and File Structure

To maintain clean separation of concerns and high readability, the codebase will adhere to the following directory layout:

```text
LastCall/
├── docs/
│   ├── PRD.md                       # Project Requirement Document
│   └── IMPLEMENTATION_PLAN.md       # Detailed Implementation Plan (This document)
├── public/
│   ├── favicon.svg                  # Application brand icon (Sage/Orange leaf or clock)
│   └── index.html                   # HTML entry point with metadata & viewport settings
├── src/
│   ├── assets/                      # Static icons, illustrations, logo SVGs
│   ├── components/
│   │   ├── common/                  # Reusable UI primitives
│   │   │   ├── Badge.jsx            # Status & Category chip component
│   │   │   ├── Badge.css
│   │   │   ├── Button.jsx           # Standard, outline, danger button styles
│   │   │   ├── Button.css
│   │   │   ├── Input.jsx            # Form input with floating label & error states
│   │   │   ├── Modal.jsx            # Accessible overlay modal shell with backdrop
│   │   │   ├── Modal.css
│   │   │   ├── Toast.jsx            # Transient feedback notifications
│   │   │   └── Toast.css
│   │   ├── layout/                  # Structural framing components
│   │   │   ├── AppLayout.jsx        # Responsive container managing Sidebar + Main
│   │   │   ├── AppLayout.css
│   │   │   ├── Sidebar.jsx          # Desktop navigation & quick stats
│   │   │   ├── Sidebar.css
│   │   │   ├── Header.jsx           # Top header bar (date, search, add CTA)
│   │   │   ├── Header.css
│   │   │   ├── BottomNav.jsx        # Mobile navigation bar
│   │   │   ├── BottomNav.css
│   │   │   └── MedicalNotice.jsx    # Sticky or footer medical disclaimer component
│   │   ├── dashboard/               # Dashboard view components
│   │   │   ├── DashboardView.jsx    # Primary dashboard view orchestrator
│   │   │   ├── DashboardView.css
│   │   │   ├── MetricCard.jsx       # Stat counter cards (Total, Soon, Expired)
│   │   │   ├── MetricCard.css
│   │   │   ├── UrgentAlertList.jsx  # Highlight list of items requiring immediate use
│   │   │   └── UrgentAlertList.css
│   │   ├── inventory/               # Inventory management components
│   │   │   ├── InventoryView.jsx    # Main inventory screen container
│   │   │   ├── InventoryView.css
│   │   │   ├── SearchFilterBar.jsx  # Search bar, category chips, sort dropdown
│   │   │   ├── SearchFilterBar.css
│   │   │   ├── ItemCard.jsx         # Card representation for grid/mobile
│   │   │   ├── ItemCard.css
│   │   │   ├── ItemRow.jsx          # Table row representation for desktop table
│   │   │   ├── ItemRow.css
│   │   │   └── EmptyState.jsx       # Illustrated empty inventory placeholder
│   │   └── modals/                  # Interactive action dialogs
│   │       ├── ItemFormModal.jsx    # Form dialog for Add and Edit actions
│   │       ├── ItemFormModal.css
│   │       ├── DeleteConfirmModal.jsx # Confirmation prompt before item deletion
│   │       └── DeleteConfirmModal.css
│   ├── context/
│   │   └── InventoryContext.jsx     # Centralized React Context & Provider
│   ├── hooks/
│   │   ├── useInventory.js          # Convenience hook consuming InventoryContext
│   │   ├── useDebounce.js           # Debounce hook for real-time text search
│   │   └── useMediaQuery.js         # Responsive breakpoint listener hook
│   ├── services/
│   │   └── storageService.js        # LocalStorage CRUD, error handling, mock seeding
│   ├── styles/
│   │   ├── variables.css            # CSS custom properties (color tokens, fonts, spacing)
│   │   ├── reset.css                # Base CSS reset and normalization
│   │   ├── typography.css           # Headings, font weights, and text styling
│   │   └── index.css                # Master stylesheet importing variables and resets
│   ├── utils/
│   │   ├── constants.js             # Enums: Categories, Statuses, Sort keys, Storage keys
│   │   ├── dateUtils.js             # Normalization, days remaining, formatting
│   │   ├── filterSortUtils.js       # Search matching, filtering, and sorting functions
│   │   └── validationUtils.js       # Form validation schemas and error checkers
│   ├── App.jsx                      # Root application component
│   └── main.jsx                     # Vite application entry point
├── package.json                     # Dependencies and build scripts
└── vite.config.js                   # Vite configuration
```

---

## 3. Data Structure and Storage Schema

### 3.1 Inventory Item Schema (JSON)
Each item is persisted as a plain JavaScript object adhering to the schema below:

```typescript
interface InventoryItem {
  id: string;               // Unique ID: "item_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  name: string;             // Item name (e.g., "Greek Yogurt", "Hyaluronic Acid Serum")
  category: CategoryType;   // Predefined category enum
  expiryDate: string;       // ISO date string format: "YYYY-MM-DD"
  openedDate: string | null;// ISO date string format: "YYYY-MM-DD" or null
  notes: string;            // Additional user notes or location info (max 250 characters)
  createdAt: string;        // ISO 8601 timestamp: "2026-11-02T14:30:00.000Z"
  updatedAt: string;        // ISO 8601 timestamp: "2026-11-02T14:30:00.000Z"
}
```

### 3.2 Constants and Enums (`src/utils/constants.js`)

```javascript
export const STORAGE_KEY = 'lastcall_inventory_v1';

export const CATEGORIES = {
  FOOD_BEVERAGE: 'Food & Beverage',
  SKINCARE_COSMETICS: 'Skincare & Cosmetics',
  MEDICINE_HEALTH: 'Medicine & Health',
  HOUSEHOLD: 'Household',
  OTHER: 'Other'
};

export const EXPIRY_STATUS = {
  EXPIRED: 'EXPIRED',           // Expiration Date < Today
  EXPIRING_SOON: 'EXPIRING_SOON', // Today <= Expiration Date <= (Today + 7 Days)
  SAFE: 'SAFE'                  // Expiration Date > (Today + 7 Days)
};

export const SORT_OPTIONS = {
  EXPIRY_ASC: 'EXPIRY_ASC',     // Nearest expiry first (Default)
  EXPIRY_DESC: 'EXPIRY_DESC',   // Furthest expiry first
  CREATED_DESC: 'CREATED_DESC', // Recently added first
  NAME_ASC: 'NAME_ASC'          // Alphabetical A-Z
};

export const STATUS_THRESHOLDS = {
  EXPIRING_SOON_DAYS: 7         // Days window to flag items as "Expiring Soon"
};
```

### 3.3 Storage Abstraction Engine (`src/services/storageService.js`)
The `storageService` acts as a fail-safe boundary between React state and the browser's raw `window.localStorage`:
- **Read Operation:** Reads `lastcall_inventory_v1`, wraps `JSON.parse` in a `try...catch` block. If parsing fails or data is corrupted, falls back gracefully to an empty array and logs a diagnostic warning without crashing the UI.
- **Write Operation:** Commits state to `localStorage` serialized via `JSON.stringify`. Wraps in quota-exceeded detection (`QuotaExceededError`) to inform the user if storage is blocked by browser restrictions.
- **Sample Data Seeding:** If the storage is completely empty upon first launch, optionally populates 3–4 realistic sample items across different categories to provide immediate visual context.

---

## 4. Implementation Details for Each Feature

### 4.1 Feature 1: Dashboard & Metrics Summary
- **Metric Computation:**
  - Computation is derived from the current inventory array through memoization (`useMemo`):
    - `totalCount = items.length`
    - `expiringSoonCount = items.filter(item => getExpiryStatus(item.expiryDate) === EXPIRY_STATUS.EXPIRING_SOON).length`
    - `expiredCount = items.filter(item => getExpiryStatus(item.expiryDate) === EXPIRY_STATUS.EXPIRED).length`
- **Interactive Metric Cards:**
  - Clicking "Expiring Soon" card automatically switches view to "My Inventory" and applies the `EXPIRING_SOON` status filter.
  - Clicking "Expired" card filters inventory by `EXPIRED`.
- **Urgent Items Attention Panel:**
  - Displays up to 5 items that are either expired or expiring within 7 days, ordered strictly by remaining days ascending.
  - Each item features a quick "Mark as Used / Delete" button.

### 4.2 Feature 2: Add New Item & Edit Item
- **Modal Lifecycle:**
  - A single reusable `ItemFormModal.jsx` handles both creation (`mode="create"`) and modification (`mode="edit"`).
  - When editing, the modal accepts the selected item as an initial prop and pre-fills all input fields.
- **Input Validation Rules:**
  - **Item Name:** Mandatory, trimmed, length between 1 and 100 characters.
  - **Category:** Mandatory, must match one of the predefined category enums.
  - **Expiration Date:** Mandatory, must be a syntactically valid date string (`YYYY-MM-DD`).
  - **Opened Date:** Optional. If filled, validation asserts that `Opened Date <= Today` and `Opened Date <= Expiration Date`. An inline warning is displayed if the opened date is placed in the future.
  - **Notes:** Optional, capped at 250 characters with a live character countdown indicator.
- **Submission Workflow:**
  - On valid submission, computes timestamp `createdAt` (or updates `updatedAt`), assigns a unique UUID if creating, dispatches the action to `InventoryContext`, triggers a success toast, and closes the modal.

### 4.3 Feature 3: My Inventory View
- **Dual Presentation Mode:**
  - Responsive Card Grid on mobile screens (< 768px).
  - Structured Data Table on tablet and desktop screens ($\ge 768px$) with toggle option to switch to Grid view.
- **Item Representation Attributes:**
  - Category Badge with category-specific icon.
  - Item Title and Notes snippet.
  - Formatted Expiry Date (e.g., `Nov 12, 2026`).
  - Dynamic Time-Delta Badge (e.g., "Expires in 3 days", "Expires today", "Expired 4 days ago").
  - Optional PAO badge if `openedDate` was logged (e.g., "Opened: Oct 20, 2026").
  - Action buttons: Quick Edit (pencil icon) and Delete (trash icon).
- **Empty State Behavior:**
  - If no items exist in inventory, shows a clean empty-state graphic with a welcoming message and a primary "Add Your First Item" button.
  - If filters return 0 results, shows a "No items match your filter criteria" message with a "Clear Filters" button.

### 4.4 Feature 4: Expiry Alerts & Status Grouping
- **Date Normalization Logic (`src/utils/dateUtils.js`):**
  - All comparisons strip hours, minutes, and seconds, evaluating strictly at local midnight (`00:00:00.000`):
    ```javascript
    export function getDaysRemaining(expiryDateString) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [year, month, day] = expiryDateString.split('-').map(Number);
      const targetDate = new Date(year, month - 1, day);
      targetDate.setHours(0, 0, 0, 0);

      const diffTime = targetDate - today;
      return Math.round(diffTime / (1000 * 60 * 60 * 24));
    }
    ```
- **Status Classification:**
  - `days < 0`: Status is `EXPIRED`.
  - `days >= 0 && days <= 7`: Status is `EXPIRING_SOON`.
  - `days > 7`: Status is `SAFE`.
- **Visual Designations:**
  - Distinct colored badges with accompanying micro-icons (Clock for Expiring Soon, Alert Circle for Expired, Checkmark for Safe).

### 4.5 Feature 5: Real-Time Search, Filtering, and Sorting
- **Pipeline Implementation (`src/utils/filterSortUtils.js`):**
  1. **Search Query:** Debounced by 150ms. Checks if `item.name.toLowerCase()` or `item.notes.toLowerCase()` includes the search token.
  2. **Category Filter:** Matches `item.category === selectedCategory` unless set to `'ALL'`.
  3. **Status Filter:** Matches `getExpiryStatus(item.expiryDate) === selectedStatus` unless set to `'ALL'`.
  4. **Sorting:**
     - `EXPIRY_ASC`: Nearest expiry date first.
     - `EXPIRY_DESC`: Furthest expiry date first.
     - `CREATED_DESC`: Latest created date first.
     - `NAME_ASC`: Alphabetical ascending by item name.

### 4.6 Feature 6: Edit and Delete with Confirmation
- **Deletion Safeguard:**
  - To prevent accidental loss of data, clicking the delete button triggers `DeleteConfirmModal.jsx`.
  - Shows the specific name of the item to be removed.
  - "Cancel" closes the dialog safely; "Delete" executes the deletion, invokes storage sync, and triggers a confirmation toast.

### 4.7 Feature 7: Medical & Safety Disclaimer Notice
- **Persistent Header/Sidebar Disclaimer:**
  - A subtle but clear notice: *"Medicine tracking is for personal reference and reminders only. Always consult packaging and licensed healthcare professionals."*
- **Contextual Warning:**
  - Whenever the category *Medicine & Health* is selected in the Item Form, an informative warning badge is rendered below the category selector.

---

## 5. UI/UX Design Implementation

### 5.1 Design Tokens (`src/styles/variables.css`)

```css
:root {
  /* Brand Color Palette */
  --color-cream-base: #FDFBF7;
  --color-cream-light: #FAF7F0;
  --color-cream-card: #FFFFFF;
  --color-cream-hover: #F4EFE6;

  /* Primary Brand: Sage Green */
  --color-sage-primary: #60725B;
  --color-sage-dark: #4A5946;
  --color-sage-light: #EBF1EA;
  --color-sage-border: #C8D7C6;

  /* Warning Accent: Terracotta / Orange */
  --color-accent-orange: #E07A5F;
  --color-orange-dark: #C66248;
  --color-orange-light: #FFF2EE;
  --color-orange-border: #F7C8BC;

  /* Alert / Expired: Crimson Red */
  --color-alert-red: #C84B31;
  --color-alert-light: #FDF0ED;
  --color-alert-border: #F3B8AC;

  /* Typography Colors */
  --color-text-primary: #2B2D42;
  --color-text-secondary: #6C757D;
  --color-text-muted: #9E9E9E;
  --color-text-inverse: #FFFFFF;

  /* Borders & Dividers */
  --color-border-subtle: #EAE6DF;
  --color-border-medium: #DCD6CD;

  /* Elevation / Shadows */
  --shadow-sm: 0 1px 3px rgba(43, 45, 66, 0.05);
  --shadow-md: 0 4px 12px rgba(43, 45, 66, 0.07);
  --shadow-lg: 0 8px 24px rgba(43, 45, 66, 0.10);
  --shadow-modal: 0 16px 36px rgba(43, 45, 66, 0.15);

  /* Border Radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;

  /* Typography Scale */
  --font-family-base: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-size-xs: 0.75rem;     /* 12px */
  --font-size-sm: 0.875rem;    /* 14px */
  --font-size-base: 1rem;      /* 16px */
  --font-size-lg: 1.125rem;    /* 18px */
  --font-size-xl: 1.25rem;     /* 20px */
  --font-size-2xl: 1.75rem;    /* 28px */
}
```

### 5.2 Responsive Layout Strategy

#### Desktop Layout ($\ge 1024\text{px}$)
- **Left Fixed Sidebar (Width: 260px):**
  - Brand identity with Logo and slogan.
  - Primary navigation links (*Dashboard*, *My Inventory*, *Expiring Soon*).
  - Prominent `+ Add Item` button with high-contrast Sage Green background.
  - Compact Medical Disclaimer footnote.
- **Main Content Stage:**
  - Top bar featuring real-time date and global quick search.
  - 3-Column Metrics Grid (Total, Soon, Expired).
  - Main data views with comfortable padding (32px) and maximum reading width (1200px).

#### Mobile & Tablet Layout ($< 1024\text{px}$)
- **Mobile Header ($< 768\text{px}$):**
  - Brand header with logo icon and quick search icon.
- **Bottom Navigation Bar ($< 768\text{px}$):**
  - Fixed at screen bottom with 4 primary destinations:
    - 📊 Dashboard
    - 📋 Inventory
    - ⚠️ Expiring
    - ➕ Add (Elevated circular Floating Action Button with accent styling)
- **Touch-Friendly Controls:**
  - Form fields, buttons, and card touch targets strictly observe a minimum dimension of $44 \times 44\text{px}$.

---

## 6. Development Phases and Task Sequence

```mermaid
gantt
    title LastCall Implementation Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Foundation
    Project Scaffolding & Setup        :p1_1, 2026-11-03, 1d
    Design Tokens & Global CSS         :p1_2, after p1_1, 1d
    section Phase 2: Domain & Storage
    Date & Validation Utilities        :p2_1, after p1_2, 1d
    Storage Service & Inventory Context:p2_2, after p2_1, 1d
    section Phase 3: Core Features
    Item Form & Add/Edit Modals        :p3_1, after p2_2, 2d
    Dashboard & Metrics Display        :p3_2, after p3_1, 1d
    Inventory Grid & Table Views       :p3_3, after p3_2, 2d
    section Phase 4: Search & Refine
    Search, Filter & Sorting Logic     :p4_1, after p3_3, 1d
    Delete Safeguards & Toasts         :p4_2, after p4_1, 1d
    section Phase 5: Polish & QA
    Responsive Polish (Mobile Drawer)  :p5_1, after p4_2, 1d
    Cross-Browser & Edge-Case Testing  :p5_2, after p5_1, 1d
```

### Detailed Phase Breakdown

#### Phase 1: Project Scaffolding & Design Foundation
- Task 1.1: Initialize Vite React application with standard structure.
- Task 1.2: Establish `src/styles/variables.css`, `reset.css`, and global font imports (`Plus Jakarta Sans`).
- Task 1.3: Create atomic UI primitives (`Button.jsx`, `Badge.jsx`, `Input.jsx`, `Modal.jsx`).

#### Phase 2: Domain Utilities, Storage, and State Engine
- Task 2.1: Implement `src/utils/dateUtils.js` (normalized date calculations, diffing, formatted date strings).
- Task 2.2: Implement `src/services/storageService.js` (read, write, error recovery, seed sample items).
- Task 2.3: Build `src/context/InventoryContext.jsx` exposing state and dispatch functions (`addItem`, `updateItem`, `deleteItem`, `setFilters`).

#### Phase 3: Dashboard & Item Modals
- Task 3.1: Build `ItemFormModal.jsx` with input controls for Name, Category, Expiry Date, Opened Date, and Notes.
- Task 3.2: Implement client-side validation logic and error feedback in form fields.
- Task 3.3: Construct `DashboardView.jsx` with 3 dynamic Metric Cards and the Urgent Alerts carousel.

#### Phase 4: Inventory View, Filtering, and Search
- Task 4.1: Build `InventoryView.jsx` with toggleable Card Grid and Table Row layouts.
- Task 4.2: Build `SearchFilterBar.jsx` with debounced search, category dropdown, and status filter chips.
- Task 4.3: Implement multi-criteria sorting (`filterSortUtils.js`) for date ascending, descending, and alphabetical.

#### Phase 5: Deletion Safeguards, Medical Disclaimer, and Feedback
- Task 5.1: Build `DeleteConfirmModal.jsx` with item verification prompt.
- Task 5.2: Implement `Toast.jsx` notifications for user feedback upon save/edit/delete.
- Task 5.3: Integrate `MedicalNotice.jsx` into sidebar and category selector.

#### Phase 6: Responsive Layout & Mobile Navigation
- Task 6.1: Build `Sidebar.jsx` for desktop viewports.
- Task 6.2: Build `BottomNav.jsx` with dedicated Floating Action Button for mobile viewports.
- Task 6.3: Verify responsive breakpoint transitions across mobile, tablet, and desktop.

#### Phase 7: Quality Assurance & Edge-Case Verification
- Task 7.1: Comprehensive boundary testing for date calculations (today, tomorrow, leap year, past dates).
- Task 7.2: Verify LocalStorage persistence, quota handling, and page refresh persistence.

---

## 7. Testing Strategy

### 7.1 Unit & Utility Testing Matrix

| Utility / Function | Test Scenario | Expected Outcome |
| :--- | :--- | :--- |
| `getDaysRemaining()` | Target date is today | Returns `0` |
| `getDaysRemaining()` | Target date is yesterday | Returns `-1` |
| `getDaysRemaining()` | Target date is 7 days from now | Returns `7` |
| `getExpiryStatus()` | Days remaining $< 0$ | Returns `EXPIRED` |
| `getExpiryStatus()` | Days remaining between $0$ and $7$ | Returns `EXPIRING_SOON` |
| `getExpiryStatus()` | Days remaining $> 7$ | Returns `SAFE` |
| `validateItemForm()` | Empty name or missing expiry date | Returns error map identifying required fields |
| `validateItemForm()` | Opened date is set later than expiry date | Returns error *"Opened date cannot be later than expiration date"* |
| `storageService.get()` | LocalStorage corrupted or unparseable | Catches error, returns `[]` safely without throwing |

### 7.2 Manual Integration & Acceptance Testing
1. **CRUD Lifecycle Test:**
   - Create item $\rightarrow$ Check presence on Dashboard and Inventory $\rightarrow$ Edit name $\rightarrow$ Confirm updated data $\rightarrow$ Delete item $\rightarrow$ Confirm item removed from storage and UI.
2. **Filtering & Sorting Test:**
   - Apply "Food & Beverage" category filter $\rightarrow$ verify only food items appear.
   - Switch status filter to "Expiring Soon" $\rightarrow$ verify only items within $\le 7$ days show.
   - Sort by "Nearest Expiry" $\rightarrow$ confirm earliest expiring items appear at the top.
3. **Storage Persistence Test:**
   - Add items $\rightarrow$ Refresh browser window $\rightarrow$ Confirm state matches exact values prior to refresh.
4. **Responsive Layout Test:**
   - Inspect on Chrome DevTools under 375px (iPhone SE), 414px (iPhone XR), 768px (iPad), and 1440px (Desktop).
   - Ensure touch targets are clickable and bottom nav operates seamlessly on mobile.

---

## 8. Potential Challenges and Technical Solutions

### 8.1 Challenge 1: Date Normalization & Timezone Offset Glitches
- **The Issue:** JavaScript's native `new Date('YYYY-MM-DD')` parses as UTC midnight, which in positive or negative timezones can cause the date to display as the previous or next day (off-by-one error).
- **The Solution:** Custom date parsing that breaks the `YYYY-MM-DD` string into separate `[year, month, day]` integers and instantiates `new Date(year, month - 1, day, 0, 0, 0, 0)` in the user's local timezone.

### 8.2 Challenge 2: LocalStorage Quota & Incognito Restrictions
- **The Issue:** Browsers in strict private/incognito modes or with full storage can throw `QuotaExceededError` or disable `localStorage` access.
- **The Solution:** All read/write calls are wrapped inside safe `try...catch` handlers. If local storage is disabled, an in-memory fallback array is maintained for the active session, and a discreet warning banner notifies the user.

### 8.3 Challenge 3: Responsive Ergonomics Between Desktop and Mobile
- **The Issue:** A layout with both a sidebar and a dense table becomes cramped on mobile devices.
- **The Solution:** Conditional layout strategy:
  - On screens $< 768\text{px}$, the sidebar is hidden, replaced by a sleek bottom tab navigation bar and touch-friendly card grid.
  - On screens $\ge 1024\text{px}$, the permanent desktop sidebar is displayed, paired with structured table rows.

### 8.4 Challenge 4: Period After Opening (PAO) vs Sealed Expiry Date Confusion
- **The Issue:** Users may be confused about whether the item expires based on the manufacturer's printed date or how long it has been open.
- **The Solution:** The form clearly differentiates both dates. If `openedDate` is entered, the UI renders a secondary badge indicating *"Opened on [Date]"* alongside the main hard expiration date, with validation ensuring `openedDate <= expiryDate`.

### 8.5 Challenge 5: Performance with Large Datasets
- **The Issue:** Re-filtering and re-sorting hundreds of items on every keystroke in the search bar can cause UI stutter.
- **The Solution:** Use `useDebounce` (150ms delay) on the search input, combined with `useMemo` for the derived filter/sort pipeline so calculations only execute when dependencies actually change.

---

## 9. Implementation Readiness Checklist

- [x] PRD requirements fully mapped to architecture and components.
- [x] Zero-backend constraint preserved (100% React + LocalStorage).
- [x] Visual palette (Cream, Sage Green, Accent Orange, Crimson Red) defined as CSS custom properties.
- [x] Folder structure and atomic component hierarchy outlined.
- [x] Domain utilities and validation rules formalized.
- [x] Ready to commence development upon user prompt.

---
*End of Implementation Plan.*
