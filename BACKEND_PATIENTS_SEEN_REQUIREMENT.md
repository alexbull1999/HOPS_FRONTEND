# Backend API Update: Add "Patients Seen" Metric

## Summary
The frontend now displays "Patients Seen" as the first metric in specialty rows. Currently, this is **calculated on the frontend** from existing data, but should be provided directly by the backend for better accuracy and performance.

---

## Current Frontend Calculation

**For Outpatients:**
```javascript
Patients Seen (actual) = Clinics Done (actual) × Patients Per Clinic (actual)
Patients Seen (target) = Clinics Done (planned) × Patients Per Clinic (benchmark)
```

**For Theatres:**
```javascript
Patients Seen (actual) = Sessions Done (actual) × Patients Per Session (actual)
Patients Seen (target) = Sessions Done (planned) × Patients Per Session (benchmark)
```

---

## Required Backend Changes

### API Endpoint Updates

Update the following endpoints to include a new `patientsSeen` metric:

1. **GET `/api/dashboard/trust`** - Trust-level data
2. **GET `/api/dashboard/specialty/{specialty_id}`** - Specialty-level data
3. **GET `/api/dashboard/consultant/{consultant_id}`** - Consultant-level data

### New Metric Structure

Add `patientsSeen` as the **first metric** in the metrics object:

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
          // NEW METRIC - Add as first metric
          "patientsSeen": {
            "actual": "number",     // Total patients seen in period
            "target": "number",     // Target patients to see in period
            "variance": "number"    // Percentage variance
          },
          
          // Existing metrics follow...
          "clinicsDone": { ... },
          "patientsPerClinic": { ... },
          // etc.
        }
      }
    ]
  }
}
```

### Calculation Logic

**For Outpatients:**
```
actual = SUM(patients seen across all clinics in the period)
target = (planned clinics) × (benchmark patients per clinic)
variance = ((actual - target) / target) × 100
```

**For Theatres:**
```
actual = SUM(patients seen across all sessions in the period)
target = (planned sessions) × (benchmark patients per session)
variance = ((actual - target) / target) × 100
```

---

## Data Source

The `actual` value should come from:
- **Outpatients**: EPR data - count of patient appointments/attendances
- **Theatres**: EPR data - count of patients treated in theatre sessions

The `target` can be calculated from existing job planning and benchmark data.

---

## Frontend Impact

Once the backend provides `patientsSeen`:
1. Frontend will use backend data instead of calculating it
2. Remove the `calculatePatientsSeen()` function from `SpecialtyRow.jsx`
3. Variance coloring will work correctly (currently showing as grey since variance is 0)

---

## Priority

**Medium** - The frontend is working with calculated values, but having backend provide this will:
- Improve accuracy (backend has access to actual EPR counts)
- Reduce frontend complexity
- Enable proper variance calculation and color coding
- Improve performance (no client-side calculation needed)

---

## Questions?

Contact: Frontend team if clarification needed on how this metric should be displayed or integrated.
