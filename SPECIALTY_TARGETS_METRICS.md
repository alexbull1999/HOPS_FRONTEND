# Specialty Targets: Complete Metrics List

## Overview

This document lists all the performance metrics for which administrators can set targets in the Admin Center.

---

## Outpatient Metrics (5 metrics)

These metrics apply to outpatient clinics and appointments.

| Metric | Description | Input Format | Example Target | Notes |
|--------|-------------|--------------|----------------|-------|
| **Patients Per Clinic** | Average number of patients seen per clinic session | Number (decimal) | 9.5 | Higher is generally better |
| **First:Follow-up Ratio** | Ratio of first appointments to follow-up appointments | Decimal (0-1) | 0.33 (displays as 3:7) | Converted to simplified ratio for display (0-10 scale) |
| **DNA Rate** | Did Not Attend rate - percentage of patients who don't show up | Percentage | 5.0% | Lower is better |
| **HIC Rate** | Hospital Initiated Cancellation rate | Percentage | 10.0% | Lower is better |
| **PIC Rate** | Patient Initiated Cancellation rate | Percentage | 15.0% | Lower is better |

---

## Theatre Metrics (5 metrics)

These metrics apply to theatre/surgical sessions.

| Metric | Description | Input Format | Example Target | Notes |
|--------|-------------|--------------|----------------|-------|
| **Patients Per Session** | Average number of patients treated per theatre session | Number (decimal) | 3.8 | Higher is generally better |
| **Touchtime Utilization** | Percentage of session time spent in surgery | Percentage | 85.0% | Higher is better |
| **Cancellation Rate** | Theatre cancellation rate | Percentage | 3.0% | Lower is better |
| **Late Start** | Percentage of sessions that start late | Percentage | 5.0% | Lower is better |
| **Early Finish** | Percentage of sessions that finish early | Percentage | 8.0% | Lower is better |

---

## Total: 10 Configurable Metrics

- **5 Outpatient metrics**
- **5 Theatre metrics**

---

## How Targets Are Used

### 1. In the Admin Center
- Admins can view and edit all targets for each specialty
- Each specialty can have different target values
- Targets can be left blank (null) if not set

### 2. On the Dashboard

**Trust View (Specialty Rows)**:
- Currently displays 3-4 key metrics with targets:
  - Patients Seen (against target)
  - Clinics/Sessions Done (actual/planned)
  - Patients Per Clinic/Session (against target)
  - First:Follow-up Ratio / Touchtime Util (against target)

**Specialty Drill-down View**:
- Displays ALL metrics with their targets
- Shows variance from target with color coding:
  - 🟢 Green: On track or exceeding target
  - 🟡 Yellow: Slightly below target
  - 🔴 Red: Significantly below target

**Consultant View**:
- Shows individual consultant performance against specialty targets

### 3. Variance Calculation

The backend calculates variance as:
```
variance = ((actual - target) / target) × 100
```

For metrics where **lower is better** (DNA, HIC, PIC, Cancellation, Late Start, Early Finish):
- Variance is inverted for status calculation
- Being below target is "good" (green)
- Being above target is "bad" (red)

For metrics where **higher is better** (Patients Per, Touchtime):
- Being above target is "good" (green)
- Being below target is "bad" (red)

---

## Data Flow Summary

```
1. Admin sets targets in Admin Center
   ↓
2. Frontend sends PUT /api/targets/specialties/{id}
   ↓
3. Backend stores in specialty_targets table
   ↓
4. User views Dashboard
   ↓
5. Frontend requests GET /api/dashboard/trust
   ↓
6. Backend includes targets in response
   ↓
7. Dashboard displays metrics with targets and color coding
```

---

## Implementation Status

### ✅ Completed (Frontend)
- Admin Center UI with all 10 metrics
- EditTargetsModal with all input fields
- SpecialtyTargetsTable displaying all targets
- API hook structure ready for backend integration
- Dashboard components ready to consume all target fields

### 🔨 Pending (Backend)
- Create `specialty_targets` table with all 10 fields
- Implement GET/PUT endpoints for targets
- Modify dashboard endpoints to include all targets in responses
- Implement target-aware variance calculations

---

## Notes for Backend Implementation

1. **Field Naming Convention**:
   - Frontend uses camelCase: `patientsPerClinic`, `dnaRate`
   - Backend should use snake_case: `patients_per_clinic`, `dna_rate`
   - The frontend hooks handle the transformation

2. **Null Handling**:
   - All target fields should accept `null`
   - `null` means "no target set"
   - Frontend displays "No target set" or "Not set" for null values

3. **Validation**:
   - Percentage fields: 0-100
   - Ratio fields: 0-1
   - Count fields: >= 0
   - All fields allow decimals

4. **Authorization**:
   - Only admins can view/edit targets
   - Regular users see targets in dashboard but can't modify them

---

## See Also

- `BACKEND_SPECIALTY_TARGETS_API.md` - Complete API specification
- `SPECIALTY_TARGETS_FLOW.md` - End-to-end flow documentation
- `src/hooks/useTargets.js` - Frontend integration hooks
