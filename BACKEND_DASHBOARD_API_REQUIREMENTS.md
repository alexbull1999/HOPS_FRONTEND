# HOPS Dashboard - Backend API Requirements
---

## Overview

This document specifies the API endpoints required for the HOPS Dashboard frontend. The dashboard provides a three-level drill-down view (Trust → Specialty → Consultant) with real-time performance metrics for outpatient clinics and theatre sessions.

---

## Authentication & Trust Context

All endpoints require authentication via **httpOnly cookies** (Microsoft Entra ID session).

**Authentication Flow:**
1. User authenticates via Microsoft Entra ID
2. Backend validates the user's identity and retrieves user's trust memberships
3. Backend stores user identity and list of trust memberships in session
4. Backend sets httpOnly cookie with session token
5. Frontend sends cookie with all subsequent requests
6. **Frontend includes `trustId` query parameter in dashboard requests**
7. **Backend validates that the user has access to the requested `trustId`**

**Multi-Trust Support:**
- Users can belong to **multiple trusts** (e.g., a consultant working across two hospital trusts)
- Frontend stores the list of trust memberships from `/auth/set-token` response
- Frontend includes `selectedTrustId` in all dashboard API calls
- Backend validates the `trustId` against the user's memberships before returning data

**Critical Security Requirement - Trust Isolation:**
- 🔒 **Frontend sends `trustId` as a query parameter**
- 🔒 **Backend MUST validate user has access to the requested `trustId`**
- 🔒 **Backend MUST filter all queries by the validated `trustId`**
- Return `403 Forbidden` if user attempts to access a trust they don't belong to
- Example: User has access to Trust A and Trust B. If they request Trust C data → `403 Forbidden`

**Error Handling:**
- Return `401 Unauthorized` if session is invalid
- Return `403 Forbidden` if user doesn't have access to the requested trust
- Return `400 Bad Request` if `trustId` parameter is missing
- Frontend will automatically redirect to login page on 401

---

## Base Configuration

- **Base URL:** `/api/dashboard`
- **Content-Type:** `application/json`
- **Credentials:** Include cookies with all requests
- **Response Format:** All responses follow the structure below

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* endpoint-specific data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Error Codes
- `UNAUTHORIZED` - User not authenticated
- `FORBIDDEN` - User doesn't have access to this data
- `NOT_FOUND` - Resource not found
- `INVALID_PARAMETERS` - Invalid query parameters
- `SERVER_ERROR` - Internal server error

---

## Endpoint 1: Get Trust-Level Data

### Request
```
GET /api/dashboard/trust?trustId={trustId}&tab={tab}&dateRange={dateRange}
```

### Query Parameters

| Parameter | Type | Required | Values | Description |
|-----------|------|----------|--------|-------------|
| `trustId` | string | Yes | UUID/String | Trust identifier |
| `tab` | string | Yes | `outpatients`, `theatres` | Data category |
| `dateRange` | string | Yes | `current`, `last3months`, `last6months`, `ytd` | Time period |

**Trust Context & Security:**
- ✅ **`trustId` is sent from frontend** as a query parameter
- 🔒 **Backend MUST validate user has access to this trust**
- Check user's memberships from session: Does `trustId` exist in user's trust list?
- If user doesn't have access → Return `403 Forbidden`
- Example: `SELECT * FROM specialties WHERE trust_id = :trustId AND :trustId IN user.trust_ids`

### Response Structure

```json
{
  "success": true,
  "data": {
    "specialties": [
      {
        "id": "ophthalmology",
        "name": "Ophthalmology",
        "consultantCount": 4,
        "metrics": {
          // For tab=outpatients
          "clinicsDone": {
            "actual": 245,
            "planned": 260,
            "variance": -5.8
          },
          "patientsPerClinic": {
            "actual": 8.2,
            "benchmark": 9.5,
            "variance": -13.7
          },
          "firstFollowRatio": {
            "actual": 0.31,
            "target": 0.28,
            "variance": 10.7
          },
          "dnaRate": {
            "actual": 6.8,
            "benchmark": 5.5,
            "variance": 23.6
          },
          "hicRate": {
            "actual": 3.2,
            "benchmark": 2.0,
            "variance": 60.0
          },
          "picRate": {
            "actual": 4.1,
            "benchmark": 3.5,
            "variance": 17.1
          }
        }
      }
    ]
  }
}
```

### Metrics for `tab=theatres`

When `tab=theatres`, replace the metrics with:

```json
"metrics": {
  "sessionsDone": {
    "actual": 185,
    "planned": 195,
    "variance": -5.1
  },
  "patientsPerSession": {
    "actual": 3.2,
    "benchmark": 3.8,
    "variance": -15.8
  },
  "touchtimeUtil": {
    "actual": 72.5,
    "benchmark": 80.0,
    "variance": -9.4
  },
  "cancellations": {
    "actual": 8.2,
    "benchmark": 5.0,
    "variance": 64.0
  },
  "lateStarts": {
    "actual": 15.3,
    "benchmark": 10.0,
    "variance": 53.0
  },
  "earlyFinish": {
    "actual": 12.8,
    "benchmark": 8.0,
    "variance": 60.0
  }
}
```

### Notes for Backend
- **🔒 CRITICAL:** Validate user has access to the requested `trustId`
- **🔒 CRITICAL:** Filter all data by the validated `trustId`
- Aggregate data across all specialties for the requested trust
- Return specialties sorted alphabetically by name
- `variance` = `((actual - target) / target) * 100`
- `consultantCount` is the number of consultants in that specialty (within this trust)

### Implementation Example (Pseudocode)
```python
@app.get("/api/dashboard/trust")
def get_trust_data(trustId: str, tab: str, dateRange: str, session: Session):
    # Validate trustId is provided
    if not trustId:
        return {"success": False, "error": {"code": "INVALID_PARAMETERS", "message": "trustId is required"}}
    
    # Get user's trust memberships from session
    user_trust_ids = [m.trust_id for m in session.user.memberships]
    
    # Validate user has access to this trust
    if trustId not in user_trust_ids:
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Access denied to this trust"}}
    
    # Fetch data filtered by validated trustId
    specialties = db.query(Specialty).filter(
        Specialty.trust_id == trustId
    ).all()
    
    # Return filtered data
    return {
        "success": True,
        "data": {"specialties": specialties}
    }
```

---

## Endpoint 2: Get Specialty-Level Data

### Request
```
GET /api/dashboard/specialty/{specialtyId}?trustId={trustId}&tab={tab}&dateRange={dateRange}
```

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `specialtyId` | string | Unique specialty identifier (e.g., "ophthalmology") |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `trustId` | string | Yes | Trust identifier |
| `tab` | string | Yes | `outpatients` or `theatres` |
| `dateRange` | string | Yes | Time period |

### Response Structure

```json
{
  "success": true,
  "data": {
    "id": "ophthalmology",
    "name": "Ophthalmology",
    "consultantCount": 4,
    "metrics": {
      // Same structure as trust-level, but for this specialty only
      "clinicsDone": { "actual": 245, "planned": 260, "variance": -5.8 }
      // ... other metrics
    },
    "consultants": [
      {
        "id": "oph-cons-1",
        "name": "Dr. Sarah Mitchell",
        "metrics": {
          // Same metric structure as specialty level
          "clinicsDone": { "actual": 42, "planned": 45, "variance": -6.7 }
          // ... other metrics
        }
      }
    ]
  }
}
```

### Notes for Backend
- **🔒 CRITICAL:** Validate user has access to the requested `trustId`
- **🔒 CRITICAL:** Verify specialty belongs to the validated trust
- Return `403 FORBIDDEN` if user doesn't have access to the trust
- Return `404 NOT_FOUND` if specialty doesn't exist or doesn't belong to the trust
- Return all consultants within the specialty (filtered by trust)
- Consultants should be sorted alphabetically by name
- Specialty metrics should be aggregated from consultant data

### Security Check Example (Pseudocode)
```python
@app.get("/api/dashboard/specialty/{specialty_id}")
def get_specialty_data(specialty_id: str, trustId: str, session: Session):
    # Validate user has access to this trust
    user_trust_ids = [m.trust_id for m in session.user.memberships]
    if trustId not in user_trust_ids:
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Access denied"}}
    
    # Verify specialty belongs to this trust
    specialty = db.query(Specialty).filter(
        Specialty.id == specialty_id,
        Specialty.trust_id == trustId  # Security check
    ).first()
    
    if not specialty:
        return {"success": False, "error": {"code": "NOT_FOUND"}}
    
    return {"success": True, "data": specialty}
```

---

## Endpoint 3: Get Consultant-Level Data

### Request
```
GET /api/dashboard/consultant/{consultantId}?trustId={trustId}&tab={tab}&dateRange={dateRange}
```

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `consultantId` | string | Unique consultant identifier |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `trustId` | string | Yes | Trust identifier |
| `tab` | string | Yes | `outpatients` or `theatres` |
| `dateRange` | string | Yes | Time period |

### Response Structure

```json
{
  "success": true,
  "data": {
    "id": "oph-cons-1",
    "name": "Dr. Sarah Mitchell",
    "specialtyId": "ophthalmology",
    "specialtyName": "Ophthalmology",
    "metrics": {
      // Same metric structure as above
      "clinicsDone": { "actual": 42, "planned": 45, "variance": -6.7 }
      // ... other metrics
    },
    "jobPlan": {
      "outpatientClinicsPerWeek": {
        "planned": 2.5,
        "actual": 2.1
      },
      "theatreSessionsPerWeek": {
        "planned": 1.88,
        "actual": 1.75
      },
      "workingWeeksPerYear": 42,
      "directClinicalCarePAs": 7.5,
      "spaAllocation": 2.5
    }
  }
}
```

### Notes for Backend
- **🔒 CRITICAL:** Validate user has access to the requested `trustId`
- **🔒 CRITICAL:** Verify consultant belongs to the validated trust
- Return `403 FORBIDDEN` if user doesn't have access to the trust
- Return `404 NOT_FOUND` if consultant doesn't exist or doesn't belong to the trust
- Job plan data comes from uploaded job planning files
- If job plan data is not available, return `null` for `jobPlan` field

### Security Check Example (Pseudocode)
```python
@app.get("/api/dashboard/consultant/{consultant_id}")
def get_consultant_data(consultant_id: str, trustId: str, session: Session):
    # Validate user has access to this trust
    user_trust_ids = [m.trust_id for m in session.user.memberships]
    if trustId not in user_trust_ids:
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Access denied"}}
    
    # Verify consultant belongs to this trust
    consultant = db.query(Consultant).filter(
        Consultant.id == consultant_id,
        Consultant.trust_id == trustId  # Security check
    ).first()
    
    if not consultant:
        return {"success": False, "error": {"code": "NOT_FOUND"}}
    
    return {"success": True, "data": consultant}
```

---

## Endpoint 4: Get Metric Trend Data (Optional for MVP)

### Request
```
GET /api/dashboard/trend?trustId={trustId}&level={level}&id={id}&metric={metric}&tab={tab}&dateRange={dateRange}
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `trustId` | string | Yes | Trust identifier |
| `level` | string | Yes | `trust`, `specialty`, `consultant` |
| `id` | string | No | Entity ID (omit for trust level) |
| `metric` | string | Yes | Metric key (e.g., `clinicsDone`, `dnaRate`) |
| `tab` | string | Yes | `outpatients` or `theatres` |
| `dateRange` | string | Yes | Time period |

### Response Structure

```json
{
  "success": true,
  "data": {
    "metric": "clinicsDone",
    "label": "Clinics Done",
    "level": "specialty",
    "entityName": "Ophthalmology",
    "current": {
      "actual": 245,
      "target": 260,
      "variance": -5.8
    },
    "trendData": [
      {
        "month": "Mar",
        "actual": 240,
        "target": 260,
        "benchmark": 273
      },
      {
        "month": "Apr",
        "actual": 238,
        "target": 260,
        "benchmark": 273
      }
      // ... more months
    ]
  }
}
```

### Notes for Backend
- **🔒 CRITICAL:** Validate user has access to the requested `trustId`
- **🔒 CRITICAL:** Ensure all entities (specialty/consultant) belong to the validated trust
- `trendData` should contain monthly data points
- Number of data points depends on `dateRange`:
  - `last3months`: 3 months
  - `last6months`: 6 months
  - `ytd`: January to current month
  - `current`: Can return 6 months of historical data
- If trend data is not available yet, return empty array `[]`
- Frontend will generate mock trend data if array is empty

---

## Data Aggregation Rules

### Variance Calculation
```
variance = ((actual - target) / target) * 100
```
- Positive variance: actual is higher than target
- Negative variance: actual is lower than target

### Metric Aggregation at Trust Level

**For COUNT metrics** (clinicsDone, sessionsDone):
- Sum across all specialties

**For RATE metrics** (dnaRate, cancellations, etc):
- Calculate weighted average based on volume
- Example: `totalDNAs / totalAppointments * 100`

**For RATIO metrics** (patientsPerClinic, firstFollowRatio):
- Calculate weighted average
- Example: `totalPatients / totalClinics`

### Date Range Handling

| `dateRange` Value | Data to Return |
|-------------------|----------------|
| `current` | Current month (October 2025) |
| `last3months` | August, September, October 2025 |
| `last6months` | May through October 2025 |
| `ytd` | January through October 2025 |

---

## Metric Definitions

### Outpatient Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `clinicsDone` | Count | Number of clinics held vs planned |
| `patientsPerClinic` | Ratio | Average patients seen per clinic |
| `firstFollowRatio` | Ratio | Ratio of first:follow-up appointments (0-1) |
| `dnaRate` | Percentage | Did Not Attend rate |
| `hicRate` | Percentage | Hospital Initiated Cancellation rate |
| `picRate` | Percentage | Patient Initiated Cancellation rate |

### Theatre Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `sessionsDone` | Count | Number of theatre sessions vs planned |
| `patientsPerSession` | Ratio | Average patients per theatre session |
| `touchtimeUtil` | Percentage | Touchtime utilization % |
| `cancellations` | Percentage | Cancellation rate |
| `lateStarts` | Minutes | Average late start time (minutes) |
| `earlyFinish` | Minutes | Average early finish time (minutes) |

---

## Data Sources

The backend should pull data from three sources:

1. **Job Planning Data** → `clinicsDone`, `sessionsDone`, `jobPlan` fields
2. **EPR Data** → `patientsPerClinic`, `dnaRate`, `hicRate`, `picRate`, etc.
3. **Calculated Metrics** → `variance`, aggregations, ratios

---

## Performance Considerations

### Caching
- Consider caching responses for 5-10 minutes
- Dashboard data doesn't change frequently
- Use cache key: `{endpoint}:{tab}:{dateRange}:{entityId}`

### Query Optimization
- Pre-aggregate data at trust/specialty levels if possible
- Index on: `specialty_id`, `consultant_id`, `date_range`
- Consider materialized views for complex aggregations

### Response Time Targets
- Trust view: < 500ms
- Specialty view: < 300ms
- Consultant view: < 200ms
- Trend data: < 500ms

---

## Error Scenarios to Handle

### Data Not Available
If data hasn't been uploaded for a date range:
```json
{
  "success": true,
  "data": {
    "specialties": []
  }
}
```

### Invalid Specialty/Consultant ID
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Specialty not found"
  }
}
```

### Unauthorized Access
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

---

## Testing Checklist

### Authentication & Security
- [ ] Verify authentication with valid session
- [ ] Verify 401 response with invalid/missing session
- [ ] **🔒 Verify trust isolation:** User with access to Trust A cannot access Trust B's data
- [ ] **🔒 Test with valid trustId that user doesn't have access to** (should return 403)
- [ ] **🔒 Test with specialty/consultant IDs from different trusts** (should return 404)
- [ ] **🔒 Test multi-trust user:** Can access data for Trust A and Trust B, but not Trust C
- [ ] Verify 400 response when `trustId` parameter is missing
- [ ] Verify session contains user's trust memberships after login

### Functionality
- [ ] Test all endpoints with both `outpatients` and `theatres` tabs
- [ ] Test all date ranges: `current`, `last3months`, `last6months`, `ytd`
- [ ] Verify variance calculations are correct
- [ ] Verify metric aggregations at trust level
- [ ] Test with missing data (should return empty arrays, not errors)
- [ ] Test with invalid IDs (should return 404)

### Performance
- [ ] Verify response times meet targets
- [ ] Test concurrent requests (caching)
- [ ] Verify database queries include trust filtering

---

## Example Frontend Usage

```javascript
// Get selected trust from context
const { selectedTrustId } = useAuth();

// Trust level
const response = await fetch(
  `/api/dashboard/trust?trustId=${selectedTrustId}&tab=outpatients&dateRange=current`,
  { credentials: 'include' } // Important: sends cookies
);

// Specialty level
const response = await fetch(
  `/api/dashboard/specialty/ophthalmology?trustId=${selectedTrustId}&tab=theatres&dateRange=last6months`,
  { credentials: 'include' }
);

// Consultant level
const response = await fetch(
  `/api/dashboard/consultant/oph-cons-1?trustId=${selectedTrustId}&tab=outpatients&dateRange=ytd`,
  { credentials: 'include' }
);
```

---

## Questions or Issues?

Contact: Alex Bull (Frontend Developer)

**Next Steps:**
1. Review this specification
2. **Confirm authentication flow captures user's trust memberships** (list of trusts user has access to)
3. **Update `/auth/set-token` to return `memberships` array** in user object
4. Confirm data source availability (job planning, EPR data)
5. Implement endpoints in order: Trust → Specialty → Consultant → Trend
6. **Ensure all endpoints:**
   - Accept `trustId` as query parameter
   - Validate user has access to the `trustId`
   - Filter all database queries by the validated `trustId`
7. Provide test environment URL for frontend integration
8. **Create test accounts with multiple trust memberships** for testing
9. Schedule integration testing session

**Critical Implementation Questions to Confirm:**
- How is trust membership determined during Microsoft Entra ID login?
- Are user trust memberships stored in the database or derived from Entra ID?
- Are specialty/consultant IDs globally unique or scoped per trust?
- How are trust boundaries enforced in the database schema?
- Can users have different roles across different trusts?

---

## Change Log

| Date | Version | Changes |
|------|---------|---------|
| Oct 2025 | 1.0 | Initial specification |
| Oct 2025 | 2.0 | **Major Update:** Added multi-trust support. All endpoints now accept `trustId` parameter. Backend validates user access to requested trust. |


