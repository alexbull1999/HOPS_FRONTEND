# Dashboard API Specification

This document defines the API endpoints and data structures required for the HOPS Dashboard frontend.

## Base URL
All endpoints are relative to: `/api/dashboard`

## Authentication
All endpoints require authentication via httpOnly cookies (Microsoft Entra ID session).

## Common Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tab` | string | Yes | One of: `outpatients`, `theatres` |
| `dateRange` | string | Yes | One of: `current`, `last3months`, `last6months`, `ytd` |

---

## Endpoints

### 1. Get Trust-Level Data

**Endpoint:** `GET /api/dashboard/trust`

**Query Parameters:**
- `tab` - Data category (outpatients or theatres)
- `dateRange` - Time period for data

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "specialties": [
      {
        "id": "string",
        "name": "string",
        "consultantCount": "number",
        "metrics": {
          // For Outpatients tab:
          "clinicsDone": {
            "actual": "number",
            "planned": "number",
            "variance": "number (percentage)"
          },
          "patientsPerClinic": {
            "actual": "number",
            "benchmark": "number",
            "variance": "number (percentage)"
          },
          "firstFollowRatio": {
            "actual": "number (0-1)",
            "target": "number (0-1)",
            "variance": "number (percentage)"
          },
          "dnaRate": {
            "actual": "number (percentage)",
            "benchmark": "number (percentage)",
            "variance": "number (percentage)"
          },
          "hicRate": {
            "actual": "number (percentage)",
            "benchmark": "number (percentage)",
            "variance": "number (percentage)"
          },
          "picRate": {
            "actual": "number (percentage)",
            "benchmark": "number (percentage)",
            "variance": "number (percentage)"
          }
          
          // For Theatres tab:
          "sessionsDone": {
            "actual": "number",
            "planned": "number",
            "variance": "number (percentage)"
          },
          "patientsPerSession": {
            "actual": "number",
            "benchmark": "number",
            "variance": "number (percentage)"
          },
          "touchtimeUtil": {
            "actual": "number (percentage)",
            "benchmark": "number (percentage)",
            "variance": "number (percentage)"
          },
          "cancellations": {
            "actual": "number (percentage)",
            "benchmark": "number (percentage)",
            "variance": "number (percentage)"
          },
          "lateStarts": {
            "actual": "number (minutes)",
            "benchmark": "number (minutes)",
            "variance": "number (percentage)"
          },
          "earlyFinish": {
            "actual": "number (minutes)",
            "benchmark": "number (minutes)",
            "variance": "number (percentage)"
          }
        }
      }
    ]
  }
}
```

**Example Request:**
```
GET /api/dashboard/trust?tab=outpatients&dateRange=current
```

---

### 2. Get Specialty-Level Data

**Endpoint:** `GET /api/dashboard/specialty/{specialtyId}`

**Path Parameters:**
- `specialtyId` - Unique identifier for the specialty

**Query Parameters:**
- `tab` - Data category (outpatients or theatres)
- `dateRange` - Time period for data

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "name": "string",
    "consultantCount": "number",
    "metrics": {
      // Same structure as trust-level metrics for this specialty
      "clinicsDone": { "actual": 0, "planned": 0, "variance": 0 },
      // ... other metrics
    },
    "consultants": [
      {
        "id": "string",
        "name": "string",
        "metrics": {
          // Same metric structure as specialty level
          "clinicsDone": { "actual": 0, "planned": 0, "variance": 0 },
          // ... other metrics
        }
      }
    ]
  }
}
```

**Example Request:**
```
GET /api/dashboard/specialty/ophthalmology?tab=outpatients&dateRange=current
```

---

### 3. Get Consultant-Level Data

**Endpoint:** `GET /api/dashboard/consultant/{consultantId}`

**Path Parameters:**
- `consultantId` - Unique identifier for the consultant

**Query Parameters:**
- `tab` - Data category (outpatients or theatres)
- `dateRange` - Time period for data

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "name": "string",
    "specialtyId": "string",
    "specialtyName": "string",
    "metrics": {
      // Same metric structure as specialty/trust level
      "clinicsDone": { "actual": 0, "planned": 0, "variance": 0 },
      // ... other metrics
    },
    "jobPlan": {
      "outpatientClinicsPerWeek": {
        "planned": "number",
        "actual": "number"
      },
      "theatreSessionsPerWeek": {
        "planned": "number",
        "actual": "number"
      },
      "workingWeeksPerYear": "number",
      "directClinicalCarePAs": "number",
      "spaAllocation": "number"
    }
  }
}
```

**Example Request:**
```
GET /api/dashboard/consultant/oph-cons-1?tab=outpatients&dateRange=current
```

---

### 4. Get Metric Trend Data

**Endpoint:** `GET /api/dashboard/trend`

**Query Parameters:**
- `level` - One of: `trust`, `specialty`, `consultant`
- `id` - Entity ID (specialty ID or consultant ID; omit for trust level)
- `metric` - Metric key (e.g., `clinicsDone`, `patientsPerClinic`, etc.)
- `dateRange` - Time period for trend data
- `tab` - Data category (outpatients or theatres)

**Response Structure:**
```json
{
  "success": true,
  "data": {
    "metric": "string",
    "label": "string",
    "level": "string",
    "entityName": "string",
    "current": {
      "actual": "number",
      "target": "number",
      "variance": "number"
    },
    "trendData": [
      {
        "month": "string (e.g., 'Mar', 'Apr')",
        "actual": "number",
        "target": "number",
        "benchmark": "number"
      }
    ]
  }
}
```

**Example Request:**
```
GET /api/dashboard/trend?level=specialty&id=ophthalmology&metric=clinicsDone&dateRange=last6months&tab=outpatients
```

---

## Data Type Specifications

### Metric Object
```typescript
interface Metric {
  actual: number;
  planned?: number;      // Used for clinicsDone, sessionsDone
  benchmark?: number;    // Used for most other metrics
  target?: number;       // Used for firstFollowRatio
  variance: number;      // Percentage difference (can be positive or negative)
}
```

### Date Range Values
- `current` - Current month (e.g., August 2025)
- `last3months` - Last 3 months of data
- `last6months` - Last 6 months of data
- `ytd` - Year to date

### Tab Values
- `outpatients` - Outpatient clinic data
- `theatres` - Theatre/surgical data

---

## Error Responses

All endpoints should return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string"
  }
}
```

### Common Error Codes
- `UNAUTHORIZED` - User not authenticated
- `FORBIDDEN` - User doesn't have access to this data
- `NOT_FOUND` - Resource not found
- `INVALID_PARAMETERS` - Invalid query parameters
- `SERVER_ERROR` - Internal server error

---

## Notes for Backend Implementation

1. **Variance Calculation:** Variance should be calculated as `((actual - target) / target) * 100`
2. **Metric Interpretation:**
   - Lower is better for: `dnaRate`, `hicRate`, `picRate`, `cancellations`, `lateStarts`, `earlyFinish`
   - Higher is better for: `patientsPerClinic`, `patientsPerSession`, `touchtimeUtil`
   - On-target is best for: `firstFollowRatio`, `clinicsDone`, `sessionsDone`
3. **Data Aggregation:** Trust-level metrics should be aggregated from all specialties
4. **Caching:** Consider caching responses for 5-10 minutes as dashboard data doesn't change frequently
5. **Performance:** Ensure queries are optimized as dashboard may make multiple concurrent requests

---

## Frontend Usage Examples

```javascript
// Fetch trust-level outpatient data for current month
const response = await api.get('/api/dashboard/trust', {
  params: { tab: 'outpatients', dateRange: 'current' }
});

// Fetch specialty drill-down
const specialty = await api.get('/api/dashboard/specialty/ophthalmology', {
  params: { tab: 'theatres', dateRange: 'last6months' }
});

// Fetch metric trend for modal
const trend = await api.get('/api/dashboard/trend', {
  params: {
    level: 'consultant',
    id: 'oph-cons-1',
    metric: 'dnaRate',
    tab: 'outpatients',
    dateRange: 'last6months'
  }
});
```

