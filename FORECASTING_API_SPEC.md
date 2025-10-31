# Demand Forecasting API Specification

## Overview
This document defines the API endpoints and data structures required for the Demand Forecasting feature in HOPS.

---

## Baseline Data

### `GET /api/forecasting/baseline`

**Description:** Get current demand and staffing baseline data for forecasting. This combines Activity Plan data (historical demand) with current job plans (current staffing).

**Query Parameters:**
- `trustId` (required): The trust ID
- `serviceType` (optional): `outpatients` or `theatres`. If omitted, return both.
- `specialty` (optional): Filter to specific specialty. If omitted, return all specialties.

**Response Structure:**

```json
{
  "trustId": "trust_123",
  "lastUpdated": "2025-10-31T10:30:00Z",
  "outpatients": {
    "specialties": [
      {
        "id": "ophthalmology",
        "name": "Ophthalmology",
        "demand": {
          "first": {
            "consultant": 12000,
            "nonConsultant": 3000
          },
          "followUp": {
            "consultant": 55000,
            "nonConsultant": 12380
          },
          "total": 82380
        },
        "staff": {
          "consultants": 4,
          "nonConsultants": 2
        },
        "productivity": {
          "consultantClinicsPerYear": 45,
          "nonConsultantClinicsPerYear": 40,
          "consultantPatientsPerClinic": 9.5,
          "nonConsultantPatientsPerClinic": 7.2,
          "consultantFirstFollowRatio": 0.15,
          "nonConsultantFirstFollowRatio": 0.05
        }
      },
      {
        "id": "cardiology",
        "name": "Cardiology",
        "demand": {
          "first": {
            "consultant": 9500,
            "nonConsultant": 2100
          },
          "followUp": {
            "consultant": 52000,
            "nonConsultant": 12000
          },
          "total": 75600
        },
        "staff": {
          "consultants": 3,
          "nonConsultants": 2
        },
        "productivity": {
          "consultantClinicsPerYear": 48,
          "nonConsultantClinicsPerYear": 42,
          "consultantPatientsPerClinic": 9.8,
          "nonConsultantPatientsPerClinic": 7.5,
          "consultantFirstFollowRatio": 0.13,
          "nonConsultantFirstFollowRatio": 0.04
        }
      }
    ]
  },
  "theatres": {
    "specialties": [
      {
        "id": "ophthalmology",
        "name": "Ophthalmology",
        "demand": {
          "totalOperations": 3500
        },
        "staff": {
          "consultants": 4
        },
        "productivity": {
          "consultantSessionsPerYear": 45,
          "consultantPatientsPerSession": 3.5
        }
      },
      {
        "id": "cardiology",
        "name": "Cardiology",
        "demand": {
          "totalOperations": 2800
        },
        "staff": {
          "consultants": 3
        },
        "productivity": {
          "consultantSessionsPerYear": 48,
          "consultantPatientsPerSession": 3.0
        }
      }
    ]
  }
}
```

**Notes:**
- Demand numbers are annual totals
- Productivity metrics are used to calculate capacity when adding new staff
- `consultantFirstFollowRatio` is the ratio of first appointments to total (e.g., 0.15 = 15% first, 85% follow-up)

---

## Scenarios Management

### `GET /api/forecasting/scenarios`

**Description:** Get all forecasting scenarios for a trust.

**Query Parameters:**
- `trustId` (required): The trust ID

**Response Structure:**

```json
{
  "scenarios": [
    {
      "id": "scenario_001",
      "name": "Baseline - 5% Growth",
      "description": "Standard 5% annual growth across all specialties",
      "created": "2025-10-01T14:30:00Z",
      "lastModified": "2025-10-15T09:20:00Z",
      "timeHorizon": 5,
      "serviceType": "outpatients",
      "growthRates": {
        "overall": 5,
        "specialties": {
          "ophthalmology": {
            "first": { "consultant": 5, "nonConsultant": 5 },
            "followUp": { "consultant": 5, "nonConsultant": 5 }
          },
          "cardiology": {
            "first": { "consultant": 5, "nonConsultant": 5 },
            "followUp": { "consultant": 5, "nonConsultant": 5 }
          }
        }
      }
    },
    {
      "id": "scenario_002",
      "name": "Theatre Expansion",
      "description": "10% growth in orthopaedic surgeries",
      "created": "2025-10-10T11:00:00Z",
      "lastModified": "2025-10-10T11:00:00Z",
      "timeHorizon": 3,
      "serviceType": "theatres",
      "growthRates": {
        "overall": 7,
        "specialties": {
          "orthopaedics": 10,
          "ophthalmology": 5,
          "cardiology": 6
        }
      }
    }
  ]
}
```

**Notes:**
- For `outpatients`, growth rates are detailed by First/Follow-up and Consultant/Non-consultant
- For `theatres`, growth rates are simpler (just overall per specialty)
- Each trust should have at least one "baseline" scenario that cannot be deleted

---

### `POST /api/forecasting/scenarios`

**Description:** Create a new forecasting scenario.

**Request Body:**

```json
{
  "trustId": "trust_123",
  "name": "Aggressive Expansion",
  "description": "High growth targeting new services",
  "timeHorizon": 5,
  "serviceType": "outpatients",
  "growthRates": {
    "overall": 8,
    "specialties": {
      "ophthalmology": {
        "first": { "consultant": 10, "nonConsultant": 8 },
        "followUp": { "consultant": 8, "nonConsultant": 8 }
      }
    }
  }
}
```

**Response Structure:**

```json
{
  "id": "scenario_003",
  "name": "Aggressive Expansion",
  "description": "High growth targeting new services",
  "created": "2025-10-31T15:30:00Z",
  "lastModified": "2025-10-31T15:30:00Z",
  "timeHorizon": 5,
  "serviceType": "outpatients",
  "growthRates": {
    "overall": 8,
    "specialties": {
      "ophthalmology": {
        "first": { "consultant": 10, "nonConsultant": 8 },
        "followUp": { "consultant": 8, "nonConsultant": 8 }
      }
    }
  }
}
```

**Status Codes:**
- `201 Created`: Scenario created successfully
- `400 Bad Request`: Invalid data
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized for this trust

---

### `PUT /api/forecasting/scenarios/{scenarioId}`

**Description:** Update an existing scenario.

**Request Body:** Same structure as POST, but all fields are optional.

```json
{
  "name": "Updated Scenario Name",
  "timeHorizon": 3,
  "growthRates": {
    "specialties": {
      "cardiology": {
        "first": { "consultant": 7, "nonConsultant": 6 },
        "followUp": { "consultant": 6, "nonConsultant": 6 }
      }
    }
  }
}
```

**Response Structure:** Full updated scenario object (same as POST response)

**Status Codes:**
- `200 OK`: Scenario updated successfully
- `400 Bad Request`: Invalid data
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized for this trust
- `404 Not Found`: Scenario not found

---

### `DELETE /api/forecasting/scenarios/{scenarioId}`

**Description:** Delete a scenario.

**Response Structure:**

```json
{
  "success": true,
  "message": "Scenario deleted successfully"
}
```

**Status Codes:**
- `200 OK`: Scenario deleted successfully
- `400 Bad Request`: Cannot delete baseline scenario
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized for this trust
- `404 Not Found`: Scenario not found

---

### `POST /api/forecasting/scenarios/{scenarioId}/duplicate`

**Description:** Duplicate an existing scenario.

**Request Body:**

```json
{
  "name": "Copy of Baseline Scenario"
}
```

**Response Structure:** Full scenario object with new ID and provided name

**Status Codes:**
- `201 Created`: Scenario duplicated successfully
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized for this trust
- `404 Not Found`: Source scenario not found

---

## Projections & Analysis

### `GET /api/forecasting/projections/{scenarioId}`

**Description:** Get calculated projections for a specific scenario. While some calculations can be done client-side, this endpoint handles complex calculations and returns pre-computed results.

**Query Parameters:**
- `specialty` (optional): Filter to specific specialty

**Response Structure:**

```json
{
  "scenarioId": "scenario_001",
  "scenarioName": "Baseline - 5% Growth",
  "serviceType": "outpatients",
  "generatedAt": "2025-10-31T15:45:00Z",
  "summary": {
    "totalDemandYear0": 282380,
    "totalDemandYear5": 360289,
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
      "currentDemand": {
        "first": { "consultant": 12000, "nonConsultant": 3000 },
        "followUp": { "consultant": 55000, "nonConsultant": 12380 },
        "total": 82380
      },
      "currentStaff": {
        "consultants": 4,
        "nonConsultants": 2
      },
      "projectionsByYear": [
        {
          "year": 0,
          "yearLabel": "2025",
          "demand": {
            "first": { "consultant": 12000, "nonConsultant": 3000 },
            "followUp": { "consultant": 55000, "nonConsultant": 12380 },
            "total": 82380
          },
          "requiredStaff": {
            "consultants": 4,
            "nonConsultants": 2
          },
          "additionalStaff": {
            "consultants": 0,
            "nonConsultants": 0
          },
          "capacityGap": 0,
          "utilizationRate": 100
        },
        {
          "year": 1,
          "yearLabel": "2026",
          "demand": {
            "first": { "consultant": 12600, "nonConsultant": 3150 },
            "followUp": { "consultant": 57750, "nonConsultant": 13000 },
            "total": 86500
          },
          "requiredStaff": {
            "consultants": 5,
            "nonConsultants": 2
          },
          "additionalStaff": {
            "consultants": 1,
            "nonConsultants": 0
          },
          "capacityGap": 4120,
          "utilizationRate": 95
        }
        // ... years 2-5
      ]
    }
  ]
}
```

**Notes:**
- `year: 0` is current year (baseline)
- `capacityGap` is the shortfall in patients that cannot be seen with current staffing
- `utilizationRate` shows how stretched current resources are
- Staff calculations use the productivity metrics from baseline data

---

### `POST /api/forecasting/compare`

**Description:** Compare multiple scenarios side-by-side.

**Request Body:**

```json
{
  "trustId": "trust_123",
  "scenarioIds": ["scenario_001", "scenario_002", "scenario_003"],
  "compareYear": 5
}
```

**Response Structure:**

```json
{
  "compareYear": 5,
  "scenarios": [
    {
      "id": "scenario_001",
      "name": "Baseline - 5% Growth",
      "serviceType": "outpatients",
      "totalDemand": 360289,
      "additionalStaffRequired": {
        "consultants": 3,
        "nonConsultants": 2
      },
      "capacityGap": 77909,
      "estimatedCost": 450000,
      "specialtyBreakdown": [
        {
          "id": "ophthalmology",
          "name": "Ophthalmology",
          "demand": 105125,
          "additionalStaff": { "consultants": 1, "nonConsultants": 1 }
        }
      ]
    }
    // ... other scenarios
  ],
  "comparisonBySpecialty": [
    {
      "specialty": "Ophthalmology",
      "scenarios": {
        "scenario_001": { "demand": 105125, "staff": 5 },
        "scenario_002": { "demand": 98500, "staff": 4 },
        "scenario_003": { "demand": 118000, "staff": 6 }
      }
    }
  ]
}
```

**Status Codes:**
- `200 OK`: Comparison generated successfully
- `400 Bad Request`: Invalid scenario IDs or incompatible scenarios (e.g., mixing outpatients and theatres)
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized for these scenarios

---

## Data Update Triggers

### When should baseline data be recalculated?

1. **After new Activity Plan data upload** - The demand figures should update
2. **After job plan changes** - The current staffing numbers should update
3. **Nightly batch job** (optional) - Could recalculate all projections to ensure consistency

### Caching Strategy

- Baseline data: Cache for 1 hour (updates infrequently)
- Scenarios list: Cache for 5 minutes
- Projections: Can calculate client-side OR cache for 15 minutes on backend

---

## Error Responses

All endpoints use standard error response format:

```json
{
  "error": {
    "code": "INVALID_SCENARIO",
    "message": "The specified scenario does not exist or you do not have access to it",
    "details": {
      "scenarioId": "scenario_999"
    }
  }
}
```

Common error codes:
- `UNAUTHORIZED`: Not authenticated
- `FORBIDDEN`: Not authorized for this resource
- `NOT_FOUND`: Resource not found
- `INVALID_SCENARIO`: Scenario validation failed
- `BASELINE_MISSING`: Cannot create scenarios without baseline data
- `INCOMPATIBLE_SCENARIOS`: Cannot compare scenarios with different service types

---

## Implementation Priority

### Phase 1 (MVP)
1. `GET /api/forecasting/baseline` - Outpatients only, simplified structure
2. `GET /api/forecasting/scenarios`
3. `POST /api/forecasting/scenarios` 
4. `PUT /api/forecasting/scenarios/{scenarioId}`
5. `DELETE /api/forecasting/scenarios/{scenarioId}`

### Phase 2
6. `GET /api/forecasting/projections/{scenarioId}` - Or do calculations client-side
7. `POST /api/forecasting/scenarios/{scenarioId}/duplicate`

### Phase 3
8. `POST /api/forecasting/compare`
9. Add Theatres support to baseline
10. Enhanced projections with cost estimates

---

## Frontend Calculation Strategy

**Option A: Backend calculates everything**
- Pros: Consistent, can handle complex calculations, easier to add features like cost estimates
- Cons: More API calls, potentially slower

**Option B: Frontend calculates projections from baseline + scenario**
- Pros: Faster, fewer API calls, works offline
- Cons: Calculations duplicated if backend needs them, harder to ensure consistency

**DECISION:** Using **Option A** (backend calculates everything). The frontend calls the `/api/forecasting/projections/{scenarioId}` and `/api/forecasting/compare` endpoints for all projection calculations. This ensures consistency, makes it easier to add features like cost estimates, and centralizes the business logic on the backend.

---

## Testing Considerations

1. **Baseline data accuracy** - Ensure demand numbers match Activity Plan totals
2. **Growth rate edge cases** - Negative growth, zero growth, very high growth
3. **Staffing calculations** - Fractional FTE handling (should round up)
4. **Scenario conflicts** - Deleting scenarios that are being compared
5. **Multi-trust isolation** - Ensure one trust can't access another's scenarios


