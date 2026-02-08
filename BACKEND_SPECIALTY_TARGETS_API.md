# Backend API Requirement: Specialty Targets Management

## Overview

The frontend Admin Center now includes a "Specialty Targets" tab where administrators can set and manage target values for key performance metrics per specialty. This document outlines the required backend API endpoints and data structures to support this feature.

## Current Frontend Implementation

The frontend has been built with:
- **SpecialtyTargetsTable**: Displays all specialties with their current targets
- **EditTargetsModal**: Allows editing of target values per specialty
- **AdminCenter Integration**: New "Targets" tab in the Admin Center

## Required API Endpoints

### 1. GET /api/targets/specialties

**Purpose**: Fetch all specialties with their current target values for the selected trust.

**Request**:
```http
GET /api/targets/specialties
Headers:
  - Authorization: Bearer {token}
  - Cookie: {httpOnly cookie with trust_id}
```

**Response** (200 OK):
```json
{
  "specialties": [
    {
      "specialty_id": "uuid-string",
      "specialty_name": "Orthopaedics",
      "consultant_count": 5,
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
    },
    {
      "specialty_id": "uuid-string",
      "specialty_name": "Ophthalmology",
      "consultant_count": 32,
      "outpatient_targets": null,
      "theatre_targets": null
    }
  ]
}
```

**Response Fields**:
- `specialty_id`: Unique identifier for the specialty
- `specialty_name`: Display name of the specialty
- `consultant_count`: Number of consultants in this specialty
- `outpatient_targets`: Object containing outpatient metric targets (null if not set)
  - `patients_per_clinic`: Target average patients per clinic
  - `first_follow_ratio`: Target ratio of first to follow-up appointments (as decimal 0-1, displayed as simplified ratio e.g., 0.33 = 3:7)
  - `dna_rate`: Target DNA (Did Not Attend) rate as percentage (0-100)
  - `hic_rate`: Target HIC (Hospital Initiated Cancellation) rate as percentage (0-100)
  - `pic_rate`: Target PIC (Patient Initiated Cancellation) rate as percentage (0-100)
- `theatre_targets`: Object containing theatre metric targets (null if not set)
  - `patients_per_session`: Target average patients per theatre session
  - `touchtime_util`: Target touchtime utilization percentage (0-100)
  - `cancellation_rate`: Target cancellation rate as percentage (0-100)
  - `late_start`: Target late start rate as percentage (0-100)
  - `early_finish`: Target early finish rate as percentage (0-100)

**Error Responses**:
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User is not an admin for this trust
- `404 Not Found`: Trust not found

---

### 2. PUT /api/targets/specialties/{specialty_id}

**Purpose**: Update target values for a specific specialty.

**Request**:
```http
PUT /api/targets/specialties/{specialty_id}
Headers:
  - Authorization: Bearer {token}
  - Cookie: {httpOnly cookie with trust_id}
  - Content-Type: application/json

Body:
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

**Request Body Fields**:
- `outpatient_targets`: (optional) Outpatient target values
  - `patients_per_clinic`: (optional, float) Target patients per clinic, or null to remove
  - `first_follow_ratio`: (optional, float 0-1) First:follow-up ratio as decimal, or null to remove
  - `dna_rate`: (optional, float 0-100) Target DNA rate percentage, or null to remove
  - `hic_rate`: (optional, float 0-100) Target HIC rate percentage, or null to remove
  - `pic_rate`: (optional, float 0-100) Target PIC rate percentage, or null to remove
- `theatre_targets`: (optional) Theatre target values
  - `patients_per_session`: (optional, float) Target patients per session, or null to remove
  - `touchtime_util`: (optional, float 0-100) Touchtime utilization percentage, or null to remove
  - `cancellation_rate`: (optional, float 0-100) Target cancellation rate percentage, or null to remove
  - `late_start`: (optional, float 0-100) Target late start rate percentage, or null to remove
  - `early_finish`: (optional, float 0-100) Target early finish rate percentage, or null to remove

**Response** (200 OK):
```json
{
  "specialty_id": "uuid-string",
  "specialty_name": "Orthopaedics",
  "consultant_count": 5,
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

**Error Responses**:
- `400 Bad Request`: Invalid target values (e.g., negative numbers, ratio not in 0-1 range)
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User is not an admin for this trust
- `404 Not Found`: Specialty not found

---

## Database Schema Suggestions

### New Table: `specialty_targets`

```sql
CREATE TABLE specialty_targets (
  target_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trust_id UUID NOT NULL REFERENCES trusts(trust_id) ON DELETE CASCADE,
  specialty_name VARCHAR(255) NOT NULL,
  
  -- Outpatient targets
  patients_per_clinic DECIMAL(5,2),
  first_follow_ratio DECIMAL(3,2) CHECK (first_follow_ratio >= 0 AND first_follow_ratio <= 1),
  dna_rate DECIMAL(5,2) CHECK (dna_rate >= 0 AND dna_rate <= 100),
  hic_rate DECIMAL(5,2) CHECK (hic_rate >= 0 AND hic_rate <= 100),
  pic_rate DECIMAL(5,2) CHECK (pic_rate >= 0 AND pic_rate <= 100),
  
  -- Theatre targets
  patients_per_session DECIMAL(5,2),
  touchtime_util DECIMAL(5,2) CHECK (touchtime_util >= 0 AND touchtime_util <= 100),
  cancellation_rate DECIMAL(5,2) CHECK (cancellation_rate >= 0 AND cancellation_rate <= 100),
  late_start DECIMAL(5,2) CHECK (late_start >= 0 AND late_start <= 100),
  early_finish DECIMAL(5,2) CHECK (early_finish >= 0 AND early_finish <= 100),
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(trust_id, specialty_name)
);

CREATE INDEX idx_specialty_targets_trust ON specialty_targets(trust_id);
```

**Note**: The specialty_name should match the specialty names from the job planning/EPR data to ensure targets are correctly associated with actual data.

---

## Integration with Existing Dashboard API

**IMPORTANT**: The targets set via the Specialty Targets API should automatically flow through to the existing dashboard endpoints. No changes are needed on the frontend dashboard components once the backend is updated.

### How It Works:

1. **Admin sets targets** via the Admin Center → calls `PUT /api/targets/specialties/{specialty_id}`
2. **Backend stores targets** in the `specialty_targets` table
3. **Dashboard requests data** via existing endpoints:
   - `GET /api/dashboard/trust` - Trust-level data
   - `GET /api/dashboard/specialty/{specialty_id}` - Specialty-level data
   - `GET /api/dashboard/consultant/{consultant_id}` - Consultant-level data
4. **Backend includes targets** in the response by looking up the `specialty_targets` table
5. **Frontend displays** the targets automatically (no code changes needed)

### Example Flow:

**Step 1**: Admin sets Orthopaedics outpatient target for patients_per_clinic = 9.5

**Step 2**: User views dashboard, frontend calls `GET /api/dashboard/trust?tab=outpatients`

**Step 3**: Backend response includes the target:

```json
{
  "specialties": [
    {
      "specialty_id": "uuid",
      "specialty_name": "Orthopaedics",
      "metrics": {
        "patientsPerClinic": {
          "actual": 8.5,
          "target": 9.5,        // ← From specialty_targets table
          "benchmark": 9.5,     // ← Same as target
          "variance": -10.5,
          "status": "below"
        }
        // ... other metrics
      }
    }
  ]
}
```

**Step 4**: Frontend SpecialtyRow component displays "8.5 Target: 9.5" automatically

### Backend Implementation Notes:

When processing dashboard API requests, the backend should:

1. Query the `specialty_targets` table for the trust_id and specialty_name
2. If targets exist, populate the `target` and `benchmark` fields in the metric objects
3. If no targets exist, set `target` and `benchmark` to `null`
4. The frontend is already built to handle both cases (shows "No target set" when null)

**No frontend changes are required** - the dashboard components already consume the `target` field from the API response.

---

## Frontend Implementation Notes

The frontend currently uses mock data for specialties. Once the backend API is implemented:

1. Create a hook in `/src/hooks/useAdminData.js`:

```javascript
export const useSpecialtyTargets = () => {
  return useQuery({
    queryKey: ['specialtyTargets'],
    queryFn: async () => {
      const response = await api.get('/api/targets/specialties');
      return response.data.specialties;
    }
  });
};

export const useUpdateSpecialtyTargets = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ specialtyId, data }) => {
      const response = await api.put(`/api/targets/specialties/${specialtyId}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['specialtyTargets']);
    }
  });
};
```

2. Update `/src/pages/AdminCenter.jsx` to replace the mock data:

```javascript
// Replace mockSpecialties with:
const { data: specialties, isLoading: loadingTargets } = useSpecialtyTargets();
const updateTargetsMutation = useUpdateSpecialtyTargets();

// Update handleSaveTargets to:
const handleSaveTargets = async (data) => {
  try {
    await updateTargetsMutation.mutateAsync({
      specialtyId: editingSpecialty.id,
      data
    });
    setEditingSpecialty(null);
    setSuccessMessage(`Successfully updated targets for ${editingSpecialty.name}`);
    setTimeout(() => setSuccessMessage(''), 5000);
  } catch (error) {
    const message = error.response?.data?.detail || 'Failed to update targets';
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(''), 5000);
  }
};
```

---

## Authorization

Only users with the `admin` role for the specific trust should be able to:
- View specialty targets (GET endpoint)
- Update specialty targets (PUT endpoint)

Regular users should receive a `403 Forbidden` response if they attempt to access these endpoints.

---

## Validation Rules

**Backend should validate**:
- `patients_per_clinic` >= 0
- `patients_per_session` >= 0
- `first_follow_ratio` >= 0 AND <= 1
- `touchtime_util` >= 0 AND <= 100
- `dna_rate` >= 0 AND <= 100
- `hic_rate` >= 0 AND <= 100
- `pic_rate` >= 0 AND <= 100
- `cancellation_rate` >= 0 AND <= 100
- `late_start` >= 0 AND <= 100
- `early_finish` >= 0 AND <= 100
- All numeric fields should accept decimals (floats)
- `specialty_id` must exist for the trust
- User must be admin for the trust

---

## Testing Checklist

- [ ] Admin can fetch all specialties with targets
- [ ] Admin can update targets for a specialty
- [ ] Admin can set targets to null to remove them
- [ ] Non-admin users receive 403 error
- [ ] Invalid target values are rejected with 400 error
- [ ] Updated targets appear correctly in dashboard API responses
- [ ] Targets are isolated per trust (Trust A can't see Trust B's targets)

---

## Questions for Backend Team

1. Should we support setting targets for specialties that don't have any data yet?
2. Should there be audit logging for target changes?
3. Should there be a way to bulk update all targets at once?
4. Should historical target values be preserved for trend analysis?
