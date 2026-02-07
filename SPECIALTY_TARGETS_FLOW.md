# Specialty Targets: Complete Integration Flow

## Overview

This document explains how specialty targets flow from the Admin Center through to the Dashboard display.

---

## The Complete Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. ADMIN SETS TARGETS                                               │
│                                                                       │
│    Admin Center (Targets Tab)                                        │
│         │                                                             │
│         ├─ Admin edits targets for "Orthopaedics"                   │
│         ├─ Sets: patientsPerClinic = 9.5                            │
│         └─ Clicks "Save Targets"                                     │
│                                                                       │
│    Frontend: PUT /api/targets/specialties/{specialty_id}            │
│                                                                       │
│    Backend: Saves to specialty_targets table                         │
└─────────────────────────────────────────────────────────────────────┘

                              ⬇️

┌─────────────────────────────────────────────────────────────────────┐
│ 2. USER VIEWS DASHBOARD                                             │
│                                                                       │
│    Dashboard Page                                                     │
│         │                                                             │
│         └─ User navigates to Dashboard → Outpatients tab            │
│                                                                       │
│    Frontend: GET /api/dashboard/trust?tab=outpatients               │
└─────────────────────────────────────────────────────────────────────┘

                              ⬇️

┌─────────────────────────────────────────────────────────────────────┐
│ 3. BACKEND PROCESSES REQUEST                                        │
│                                                                       │
│    Backend receives GET /api/dashboard/trust                         │
│         │                                                             │
│         ├─ Queries performance data from EPR/job planning tables    │
│         ├─ Queries specialty_targets table for this trust           │
│         ├─ Finds: Orthopaedics.patientsPerClinic.target = 9.5      │
│         └─ Combines data and returns response                        │
└─────────────────────────────────────────────────────────────────────┘

                              ⬇️

┌─────────────────────────────────────────────────────────────────────┐
│ 4. FRONTEND DISPLAYS DATA                                           │
│                                                                       │
│    Dashboard receives response:                                      │
│    {                                                                  │
│      "specialties": [                                                 │
│        {                                                              │
│          "specialty_name": "Orthopaedics",                           │
│          "metrics": {                                                 │
│            "patientsPerClinic": {                                    │
│              "actual": 8.5,                                          │
│              "target": 9.5,     ← From specialty_targets table      │
│              "variance": -10.5,                                      │
│              "status": "below"                                       │
│            }                                                          │
│          }                                                            │
│        }                                                              │
│      ]                                                                │
│    }                                                                  │
│                                                                       │
│    SpecialtyRow component displays:                                  │
│    "8.5 Target: 9.5" in yellow (because status is "below")         │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Key Points

### ✅ What's Already Built (Frontend)

1. **Admin Center → Targets Tab**
   - UI to view/edit targets per specialty
   - Calls: `PUT /api/targets/specialties/{specialty_id}`

2. **Dashboard Components**
   - Already consume `metric.target` field from API
   - Already display targets (e.g., "8.5 Target: 9.5")
   - Already show "No target set" when `target` is null
   - Already apply color coding based on variance

### 🔨 What Needs to Be Built (Backend)

1. **New Endpoints**
   - `GET /api/targets/specialties` - Fetch all specialties with targets
   - `PUT /api/targets/specialties/{specialty_id}` - Update targets

2. **Database Table**
   - `specialty_targets` table to store target values
   - See `BACKEND_SPECIALTY_TARGETS_API.md` for schema

3. **Update Existing Dashboard Endpoints**
   - `GET /api/dashboard/trust`
   - `GET /api/dashboard/specialty/{specialty_id}`
   - `GET /api/dashboard/consultant/{consultant_id}`
   
   **Change**: When building the response, look up the `specialty_targets` table and populate the `target` field for each metric.

---

## Backend Implementation Checklist

- [ ] Create `specialty_targets` table
- [ ] Implement `GET /api/targets/specialties` endpoint
- [ ] Implement `PUT /api/targets/specialties/{specialty_id}` endpoint
- [ ] Add authorization check (admin-only for targets endpoints)
- [ ] Modify `GET /api/dashboard/trust` to include targets from `specialty_targets` table
- [ ] Modify `GET /api/dashboard/specialty/{specialty_id}` to include targets
- [ ] Modify `GET /api/dashboard/consultant/{consultant_id}` to include targets
- [ ] Test: Admin sets target → target appears in dashboard
- [ ] Test: Admin removes target (sets to null) → "No target set" appears in dashboard
- [ ] Test: Non-admin cannot access targets endpoints (403 Forbidden)

---

## Example: Setting and Viewing Targets

### Step 1: Admin Sets Target

**Admin Action**: In Admin Center → Targets tab → Edit Orthopaedics
- Sets "Patients Per Clinic" to 9.5
- Clicks "Save Targets"

**API Call**:
```http
PUT /api/targets/specialties/ortho-uuid-123
{
  "outpatient_targets": {
    "patients_per_clinic": 9.5,
    "first_follow_ratio": 0.33,
    "dna_rate": 5.0,
    "hic_rate": 10.0,
    "pic_rate": 15.0
  },
  "theatre_targets": {
    "patients_per_session": 3.8,
    "touchtime_util": 85.0,
    "cancellation_rate": 3.0,
    "late_start": 5.0,
    "early_finish": 8.0
  }
}
```

**Backend**: Stores in `specialty_targets` table:
```sql
INSERT INTO specialty_targets (
  trust_id, specialty_name, 
  patients_per_clinic, first_follow_ratio, dna_rate, hic_rate, pic_rate,
  patients_per_session, touchtime_util, cancellation_rate, late_start, early_finish
)
VALUES (
  'trust-uuid', 'Orthopaedics', 
  9.5, 0.33, 5.0, 10.0, 15.0,
  3.8, 85.0, 3.0, 5.0, 8.0
)
ON CONFLICT (trust_id, specialty_name) 
DO UPDATE SET 
  patients_per_clinic = 9.5, 
  first_follow_ratio = 0.33,
  dna_rate = 5.0,
  hic_rate = 10.0,
  pic_rate = 15.0,
  patients_per_session = 3.8,
  touchtime_util = 85.0,
  cancellation_rate = 3.0,
  late_start = 5.0,
  early_finish = 8.0;
```

### Step 2: User Views Dashboard

**User Action**: Opens Dashboard → Outpatients tab

**API Call**:
```http
GET /api/dashboard/trust?tab=outpatients
```

**Backend Logic**:
```python
# 1. Query performance data
performance_data = query_performance_metrics(trust_id, specialty_name)
# actual = 8.5 patients per clinic

# 2. Query targets
targets = query_specialty_targets(trust_id, specialty_name)
# target = 9.5 patients per clinic

# 3. Calculate variance
variance = ((actual - target) / target) * 100  # -10.5%
status = "below" if variance < -5 else "on_track" if variance < 5 else "above"

# 4. Return response
return {
  "specialty_name": "Orthopaedics",
  "metrics": {
    "patientsPerClinic": {
      "actual": 8.5,
      "target": 9.5,
      "variance": -10.5,
      "status": "below"
    }
  }
}
```

**Frontend**: SpecialtyRow displays:
```
Orthopaedics
  8.5 Target: 9.5   [shown in yellow because status is "below"]
```

---

## No Frontend Changes Needed

Once the backend implements the above, **zero frontend code changes are required** because:

1. Dashboard components already read `metric.target` from API responses
2. Dashboard components already handle null targets (show "No target set")
3. Dashboard components already apply color coding based on variance
4. The Admin Center already calls the targets API endpoints

The frontend will automatically pick up the new targets through the existing dashboard data flow! 🎯

---

## Questions?

If anything is unclear or you need more details about the expected data structures, refer to:
- `BACKEND_SPECIALTY_TARGETS_API.md` - Complete API specification
- `src/hooks/useTargets.js` - Frontend integration instructions
