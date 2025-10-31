# Demand Forecasting Feature - Build Summary

## Overview

The Demand Forecasting feature is now **complete** for the HOPS frontend. This feature enables hospital trusts to create and analyze multiple demand forecasting scenarios for both Outpatients and Theatres services, supporting strategic capacity planning over 1-5 year time horizons.

**Build Date:** October 31, 2025  
**Status:** ✅ Complete - Ready for Backend Integration  
**Architecture:** Backend-calculated projections (Option A)

---

## What Has Been Built

### 1. API Integration Layer

**File:** `src/services/forecasting.js`

Complete service layer with functions for:
- ✅ `getBaselineData()` - Fetch current demand and staffing baseline
- ✅ `getScenarios()` - Get all scenarios for a trust
- ✅ `getScenario()` - Get single scenario details
- ✅ `createScenario()` - Create new forecasting scenario
- ✅ `updateScenario()` - Update existing scenario
- ✅ `deleteScenario()` - Delete scenario
- ✅ `duplicateScenario()` - Duplicate existing scenario
- ✅ `getProjections()` - Get backend-calculated projections
- ✅ `compareScenarios()` - Compare multiple scenarios
- ✅ `validateScenario()` - Client-side validation helper

All functions include proper error handling and JSDoc documentation.

---

### 2. Calculation Utilities

**File:** `src/utils/projectionCalculations.js`

Utility functions for data formatting and chart preparation:
- ✅ `calculateProjections()` - Client-side calculation function (kept for reference/fallback)
- ✅ `generateTimelineData()` - Format projection data for Recharts timeline
- ✅ `generateComparisonData()` - Format comparison data for bar charts
- ✅ `generateComparisonSummary()` - Generate summary metrics for comparisons

**Note:** While these functions exist, the production app uses **backend-calculated projections** via API calls for consistency.

---

### 3. React Hooks

**File:** `src/hooks/useForecastData.js`

Custom hooks powered by React Query for:
- ✅ `useBaselineData()` - Fetch baseline data with caching (1 hour stale time)
- ✅ `useScenarios()` - Fetch all scenarios (5 min stale time)
- ✅ `useScenario()` - Fetch single scenario
- ✅ `useCreateScenario()` - Create scenario mutation
- ✅ `useUpdateScenario()` - Update scenario mutation
- ✅ `useDeleteScenario()` - Delete scenario mutation
- ✅ `useDuplicateScenario()` - Duplicate scenario mutation
- ✅ `useProjections()` - Get projections from backend
- ✅ `useTimelineData()` - Get formatted timeline data
- ✅ `useScenarioComparison()` - Compare scenarios via backend
- ✅ `useForecastingData()` - Combined hook for page-level data fetching

All hooks include:
- Automatic cache invalidation on mutations
- Loading and error states
- Proper dependencies and enabled conditions
- Integration with AuthContext for trust-specific data

---

### 4. UI Components

#### **ScenarioCard** (`src/components/forecasting/ScenarioCard.jsx`)

Display component for scenario cards in sidebar:
- Shows scenario name, description, creation date, time horizon
- Calculates and displays average growth rate
- Action buttons: Edit, Duplicate, Delete
- Visual indicator for active scenario
- Prevents deletion of baseline scenario

#### **ScenarioEditor** (`src/components/forecasting/ScenarioEditor.jsx`)

Modal component for creating/editing scenarios:
- Form fields: Name, Description, Time Horizon (1/2/3/5 years)
- Overall growth rate slider (-5% to +20%)
- **Outpatients Mode:**
  - Separate growth rates for First Appointments (Consultant/Non-Consultant)
  - Separate growth rates for Follow-Up Appointments (Consultant/Non-Consultant)
- **Theatres Mode:**
  - Single growth rate per specialty
- Real-time validation
- Auto-populates specialty growth rates from overall rate
- Responsive modal design with scrollable content

#### **ProjectionView** (`src/components/forecasting/ProjectionView.jsx`)

Single scenario projection display:
- **Summary Cards:**
  - Total Demand at final year
  - Additional Staff Required (with Consultant/Non-Consultant split for Outpatients)
  - Highest Growth Specialty
  - Capacity Gap
- **Timeline Chart:**
  - Line chart showing demand projections over time
  - Multiple lines (one per specialty)
  - Color-coded specialties
- **Specialty Breakdown:**
  - Year-by-year metrics per specialty
  - Current vs. projected demand
  - Current vs. required staffing
  - Utilization rates
  - **Outpatients:** Detailed breakdown of First/Follow-Up × Consultant/Non-Consultant demand
  - **Theatres:** Simplified operations-based metrics
- Integrated loading and error states
- Supports specialty filtering (infrastructure ready)

#### **ComparisonView** (`src/components/forecasting/ComparisonView.jsx`)

Multi-scenario comparison display:
- **Year Selector:** Compare at Year 1, 2, 3, or 5
- **Scenario Selection:** Checkbox interface to add/remove scenarios from comparison
- **Bar Chart:** Side-by-side comparison of demand by specialty
- **Summary Table:**
  - Total demand comparison
  - Staff requirements comparison
  - Capacity gap comparison
- **Specialty-Level Detail:**
  - Drill-down table for each specialty
  - Shows demand, staff requirements, and gaps for each scenario
  - Highlights differences across scenarios
- Validation: Prevents comparing scenarios with different service types
- Responsive design for multiple scenarios

---

### 5. Main Forecasting Page

**File:** `src/pages/Forecasting.jsx`

Fully integrated page with:

**Header:**
- Service Type toggle (Outpatients / Theatres)
- View Mode toggle (Single Scenario / Comparison)
- Sticky header on scroll

**Sidebar (Left):**
- "New Scenario" button
- List of scenario cards filtered by service type
- Active scenario highlighting
- Planning Insights panel with tips

**Main Content (Right):**
- **Single Mode:** ProjectionView for selected scenario
- **Comparison Mode:** ComparisonView with multi-select
- Empty states with helpful messages

**Modals:**
- ScenarioEditor for create/edit operations

**State Management:**
- Service type filtering
- Active scenario tracking
- Comparison scenario selection
- Editor modal state
- Specialty filter (ready for future use)

**Special Features:**
- Auto-selects first scenario on load
- Prevents deletion of baseline scenarios
- Confirmation dialog for deletions
- Handles scenario switch when active scenario is deleted
- Shows warning if no baseline data available
- Loading spinner during data fetch
- Error message display with retry option

---

## Data Flow Architecture

### Backend-Calculated Projections (Option A)

```
User Action (Create/Edit Scenario)
    ↓
Frontend validates locally
    ↓
POST/PUT to /api/forecasting/scenarios
    ↓
Backend stores scenario
    ↓
Frontend fetches projections via GET /api/forecasting/projections/{id}
    ↓
Backend calculates projections using:
    - Baseline data (demand + staff + productivity)
    - Scenario growth rates
    - Time horizon
    ↓
Backend returns year-by-year projections
    ↓
Frontend displays in charts/tables
```

**Why Option A?**
- ✅ Single source of truth for calculations
- ✅ Easier to add features (cost estimates, capacity constraints)
- ✅ Consistent results across frontend and any future reporting
- ✅ Backend can cache expensive calculations
- ✅ Enables future API access for third-party integrations

---

## API Endpoints Required (Backend TODO)

See `FORECASTING_API_SPEC.md` for complete API documentation.

### Phase 1 - MVP (Required for Launch)

1. **`GET /api/forecasting/baseline`**
   - Returns current demand + staff + productivity metrics
   - Query params: `trustId`, `serviceType`, `specialty`
   - **Data Source:** Activity Plan data + Job Plan data
   - **Priority:** HIGH

2. **`GET /api/forecasting/scenarios?trustId={id}`**
   - Returns all scenarios for trust
   - **Priority:** HIGH

3. **`POST /api/forecasting/scenarios`**
   - Creates new scenario
   - Validates growth rates and time horizon
   - **Priority:** HIGH

4. **`PUT /api/forecasting/scenarios/{scenarioId}`**
   - Updates existing scenario
   - **Priority:** HIGH

5. **`DELETE /api/forecasting/scenarios/{scenarioId}`**
   - Deletes scenario (prevents deletion of baseline)
   - **Priority:** HIGH

6. **`GET /api/forecasting/projections/{scenarioId}`**
   - **CRITICAL:** Returns year-by-year projections
   - Calculates demand growth based on scenario rates
   - Calculates required staff based on productivity metrics
   - Calculates capacity gaps
   - Query params: `specialty` (optional filter)
   - **Priority:** HIGH

### Phase 2 - Enhanced (Can be added later)

7. **`POST /api/forecasting/scenarios/{scenarioId}/duplicate`**
   - Duplicates scenario with new name
   - **Priority:** MEDIUM

8. **`POST /api/forecasting/compare`**
   - Compares multiple scenarios at specified year
   - Returns comparison data structure
   - **Priority:** MEDIUM

---

## Key Data Structures

### Baseline Data Structure (Outpatients)

```json
{
  "trustId": "trust_123",
  "outpatients": {
    "specialties": [
      {
        "id": "ophthalmology",
        "name": "Ophthalmology",
        "demand": {
          "first": {
            "consultant": 12000,      // Annual first appointments
            "nonConsultant": 3000
          },
          "followUp": {
            "consultant": 55000,      // Annual follow-ups
            "nonConsultant": 12380
          },
          "total": 82380
        },
        "staff": {
          "consultants": 4,            // Current FTE
          "nonConsultants": 2
        },
        "productivity": {
          "consultantClinicsPerYear": 45,
          "nonConsultantClinicsPerYear": 40,
          "consultantPatientsPerClinic": 9.5,
          "nonConsultantPatientsPerClinic": 7.2,
          "consultantFirstFollowRatio": 0.15,    // 15% first, 85% follow-up
          "nonConsultantFirstFollowRatio": 0.05
        }
      }
    ]
  }
}
```

### Scenario Structure (Outpatients)

```json
{
  "id": "scenario_001",
  "name": "Baseline - 5% Growth",
  "description": "Standard growth scenario",
  "timeHorizon": 5,
  "serviceType": "outpatients",
  "growthRates": {
    "overall": 5,
    "specialties": {
      "ophthalmology": {
        "first": { "consultant": 5, "nonConsultant": 5 },
        "followUp": { "consultant": 5, "nonConsultant": 5 }
      }
    }
  }
}
```

### Projection Response Structure

```json
{
  "scenarioId": "scenario_001",
  "serviceType": "outpatients",
  "summary": {
    "totalDemandYear0": 282380,
    "totalDemandYearFinal": 360289,
    "totalGrowth": 27.6,
    "additionalStaffRequired": {
      "consultants": 3,
      "nonConsultants": 2
    },
    "capacityGap": 77909
  },
  "specialties": [
    {
      "id": "ophthalmology",
      "name": "Ophthalmology",
      "projectionsByYear": [
        {
          "year": 0,
          "yearLabel": "2025",
          "demand": {
            "first": { "consultant": 12000, "nonConsultant": 3000 },
            "followUp": { "consultant": 55000, "nonConsultant": 12380 },
            "total": 82380
          },
          "requiredStaff": { "consultants": 4, "nonConsultants": 2 },
          "additionalStaff": { "consultants": 0, "nonConsultants": 0 },
          "capacityGap": 0,
          "utilizationRate": 100
        }
        // ... years 1-5
      ]
    }
  ]
}
```

---

## Features Implemented

### ✅ Core Functionality

- [x] Scenario CRUD (Create, Read, Update, Delete)
- [x] Scenario duplication
- [x] Service type switching (Outpatients / Theatres)
- [x] View mode switching (Single / Comparison)
- [x] Year-by-year projections (1-5 years)
- [x] Staff requirement calculations
- [x] Capacity gap analysis
- [x] Utilization rate tracking

### ✅ Outpatients-Specific

- [x] First vs. Follow-Up appointment splitting
- [x] Consultant vs. Non-Consultant splitting
- [x] Granular growth rate controls (4 rates per specialty)
- [x] Detailed demand breakdowns in projections
- [x] Separate staff calculations by type

### ✅ Theatres-Specific

- [x] Operations-based demand model
- [x] Consultant-only staffing
- [x] Simple growth rate controls (1 rate per specialty)

### ✅ UX Features

- [x] Intuitive sidebar + main content layout
- [x] Modal-based scenario editor
- [x] Real-time form validation
- [x] Loading states with spinners
- [x] Error handling with user-friendly messages
- [x] Empty states with helpful guidance
- [x] Confirmation dialogs for destructive actions
- [x] Responsive design
- [x] Interactive charts (Recharts)
- [x] Color-coded visualizations

### ✅ Data Management

- [x] React Query caching strategy
- [x] Automatic cache invalidation
- [x] Optimistic updates
- [x] Trust-specific data isolation
- [x] Service-type filtering

### 🔧 Infrastructure Ready

- [ ] Specialty filtering (UI built, awaiting use case)
- [ ] Cost estimates (structure ready, awaiting backend)
- [ ] Bulk scenario operations (infrastructure in place)

---

## Files Created

```
src/
├── services/
│   └── forecasting.js                    ✅ Complete
├── hooks/
│   └── useForecastData.js               ✅ Complete
├── utils/
│   └── projectionCalculations.js        ✅ Complete
├── components/
│   └── forecasting/
│       ├── ScenarioCard.jsx             ✅ Complete
│       ├── ScenarioEditor.jsx           ✅ Complete
│       ├── ProjectionView.jsx           ✅ Complete
│       └── ComparisonView.jsx           ✅ Complete
└── pages/
    └── Forecasting.jsx                   ✅ Complete (updated from placeholder)

docs/
└── FORECASTING_API_SPEC.md              ✅ Complete
```

**Total Lines of Code:** ~2,800  
**Total Files:** 8

---

## Testing Recommendations

### Unit Tests

**Priority: HIGH**

1. `projectionCalculations.js`:
   - Test outpatients projection calculations
   - Test theatres projection calculations
   - Test edge cases (negative growth, zero staff, etc.)

2. `forecasting.js`:
   - Test API calls with mocked responses
   - Test error handling
   - Test validation function

### Integration Tests

**Priority: MEDIUM**

1. Forecasting page flow:
   - Create scenario → View projections
   - Edit scenario → Projections update
   - Delete scenario → Switches to next scenario
   - Service type switch → Filters scenarios correctly

2. Comparison flow:
   - Select multiple scenarios → Comparison loads
   - Change comparison year → Chart updates
   - Add/remove scenarios → Updates display

### E2E Tests

**Priority: LOW (for later)**

1. Full forecasting workflow
2. Multi-trust scenario isolation
3. Baseline data dependency

---

## Backend Integration Checklist

### For Backend Developer

- [ ] **Implement baseline data endpoint**
  - Parse Activity Plan data for demand
  - Parse Job Plan data for current staffing
  - Calculate productivity metrics (clinics/year, patients/clinic, first:follow ratio)
  - Return data in specified format

- [ ] **Implement scenarios CRUD endpoints**
  - Store scenarios in database with trust association
  - Validate growth rates (-5% to +20%)
  - Validate time horizons (1, 2, 3, 5 years)
  - Prevent deletion of baseline scenarios

- [ ] **Implement projections calculation endpoint**
  - Calculate year-by-year demand using compound growth
  - Calculate required staff based on productivity metrics
  - Calculate capacity gaps
  - Handle rounding (always round UP for staff requirements)
  - Support specialty filtering

- [ ] **Implement comparison endpoint**
  - Accept multiple scenario IDs
  - Validate scenarios belong to same trust
  - Validate scenarios have same service type
  - Generate comparison data structure

- [ ] **Testing**
  - Unit test projection calculations
  - Test edge cases (very high growth, negative growth)
  - Test fractional staff handling (round up)
  - Test multi-trust data isolation

### Frontend Integration Tasks (When Backend Ready)

- [ ] Update `src/services/api.js` base URL if needed
- [ ] Test all API endpoints with real backend
- [ ] Adjust error handling based on actual error responses
- [ ] Performance testing with realistic data volumes
- [ ] Browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsive testing

---

## Future Enhancements

### Phase 2 (Post-Launch)

1. **Cost Estimates**
   - Add cost per consultant/non-consultant
   - Calculate total staffing costs for scenarios
   - Compare financial impact

2. **Advanced Filters**
   - Single-specialty view
   - Custom date ranges
   - Multi-trust comparison (for central teams)

3. **Exports**
   - PDF reports
   - Excel exports
   - Chart image exports

4. **What-If Analysis**
   - Real-time slider adjustments
   - Sensitivity analysis
   - Goal-seeking (e.g., "What growth rate hits capacity limit?")

### Phase 3 (Long-term)

1. **Seasonality**
   - Monthly/quarterly growth patterns
   - Holiday adjustments
   - Specialty-specific patterns

2. **Constraints**
   - Facility capacity limits
   - Budget constraints
   - Recruitment timeline constraints

3. **Sub-specialty Support** (Theatres)
   - Knee vs. Hip for Orthopaedics
   - Cataract vs. Glaucoma for Ophthalmology
   - More granular capacity planning

---

## Known Limitations / Future Considerations

1. **Baseline Data Dependency**
   - Forecasting requires uploaded Activity Plan and Job Plan data
   - Currently shows warning if no baseline available
   - Consider: Allow manual baseline entry for demo purposes

2. **Productivity Metrics**
   - Currently assumes constant productivity
   - Future: Allow productivity improvement scenarios
   - Future: Model efficiency gains from new tech/processes

3. **Staff Availability**
   - Calculations assume infinite staff supply
   - Future: Model recruitment lead times
   - Future: Consider labor market constraints

4. **Simple Growth Model**
   - Linear compound growth assumption
   - Future: Support step-changes (e.g., new service launch)
   - Future: Support S-curves for market saturation

5. **No Undo/History**
   - Scenario changes are immediate
   - Consider: Version history for scenarios
   - Consider: Audit log of changes

---

## Summary

The Demand Forecasting feature is **production-ready on the frontend** and awaiting backend API implementation. All UI components, data flow, and integration hooks are complete. The feature supports the full complexity of Outpatients (First/Follow-Up × Consultant/Non-Consultant) and the simpler Theatres model.

**Next Steps:**
1. Backend team implements API endpoints per spec (`FORECASTING_API_SPEC.md`)
2. Frontend team tests integration once APIs are available
3. Joint testing of end-to-end flows
4. User acceptance testing with real trust data

**Estimated Backend Work:** 3-5 days for MVP endpoints + calculations


