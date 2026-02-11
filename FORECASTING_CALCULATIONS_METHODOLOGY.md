# Demand Forecasting - Calculation Methodology

**Document Version:** 2.0  
**Last Updated:** February 10, 2026  
**Purpose:** Document the methodology, assumptions, and calculations used in the Demand Forecasting feature

---

## Executive Summary

This document explains how Omnia calculates future staffing requirements for demand forecasting.

### Key Changes in V2.0

**The forecasting baseline API has been simplified:**
- ✅ Now uses **patients per year** directly (from 12-month actuals)
- ✅ No more clinic/session-based capacity calculations
- ✅ Eliminates need for proportional estimation assumptions
- ✅ More accurate and simpler to understand

### How It Works

1. **Current Capacity:** Based on actual 12-month performance (patients per consultant/year)
2. **Current Utilization:** Calculated from actual vs. target patients per clinic/session
3. **Adjustable Projections:** Users can adjust utilization assumptions from current → 100%
4. **Staff Requirements:** Automatically calculated based on demand growth and selected utilization level

### Example

```
Specialty: Orthopaedics
Current State:
- 5 consultants handling 1000 patients/year each (75% utilization)
- Projected demand growth: +30% over 5 years

At Current Utilization (75%):
- Need +2 consultants

At 100% Utilization:
- Need +1 consultant
- Savings: 1 consultant fewer if productivity improved
```


---

## Overview

The Demand Forecasting feature projects future staffing requirements based on:
1. **Current demand** (patient appointments/operations from Activity Plans)
2. **Current staffing levels** (from Job Plans)
3. **Current productivity** (actual performance vs. planned capacity)
4. **Projected growth rates** (user-defined scenarios)

This document explains how we calculate **staff utilization** and **future staffing requirements** to meet projected demand.

---

## Problem Statement

### The Challenge
When demand grows by 30% over 5 years, how many additional consultants and non-consultants do we need?

The answer depends on:
- **Current staff productivity** - Are staff currently operating at full capacity or below?
- **Future productivity assumptions** - Will staff maintain current productivity or achieve 100% utilization?

### Why This Matters
- If staff are currently at 70% utilization, we may not need as many new hires
- If staff are at 95% utilization, we'll need more staff sooner
- Understanding the gap between current and optimal productivity helps with workforce planning

---

## Data Sources

### From Dashboard API (Specialty Level)
Used to calculate **current utilization**:

```json
{
  "specialtyId": "ophthalmology",
  "name": "Ophthalmology",
  "metrics": {
    "patientsPerClinic": {
      "actual": 8.2,      // Average patients actually seen per clinic
      "target": null,     // Target from admin-set specialty targets
      "benchmark": 10.0   // Default benchmark (one will be non-null)
    }
  }
}
```

**Purpose:** Calculate utilization = `(actual / target or benchmark) × 100`

### From Forecasting Baseline API (NEW SIMPLIFIED STRUCTURE)
Used for **capacity calculations**:

**Outpatients:**
```json
{
  "specialtyId": "ophthalmology",
  "demand": {
    "first": { "consultant": 12000, "nonConsultant": 3000 },
    "followUp": { "consultant": 55000, "nonConsultant": 12380 },
    "total": 82380
  },
  "staff": {
    "consultants": 5,
    "nonConsultants": 3
  },
  "productivity": {
    "consultantPatientsPerYear": 1234.5,        // Based on 12-month actuals
    "nonConsultantPatientsPerYear": 567.0,      // Based on 12-month actuals
    "consultantFirstFollowRatio": 0.19,
    "nonConsultantFirstFollowRatio": 0.25
  }
}
```

**Theatres:**
```json
{
  "specialtyId": "orthopaedics",
  "demand": {
    "totalOperations": 3500
  },
  "staff": {
    "consultants": 4
  },
  "productivity": {
    "consultantPatientsPerYear": 456.0  // Based on 12-month actuals
  }
}
```

**Key Changes:**
- ✅ No more `clinicsPerYear` or `patientsPerClinic` in productivity
- ✅ Direct `patientsPerYear` calculated from 12-month actual performance
- ✅ Simpler and more accurate

---

## Key Assumptions (Simplified in V2.0)

### Assumption 1: Capacity Based on 12-Month Actuals
**Assumption:** Staff productivity (patients per year) remains consistent unless utilization is adjusted.

**Rationale:** The baseline API now provides `patientsPerYear` based on actual 12-month performance, eliminating the need for clinic-based estimates.

### Assumption 2: Utilization Adjustment
**Assumption:** Productivity can be linearly scaled based on utilization improvements.

**Rationale:** If current utilization is 75% (actual patients per clinic / target patients per clinic), achieving 100% utilization would increase each staff member's capacity by 33% (100/75).

**Formula:**
```
Adjusted Capacity = Base Capacity × (Target Utilization / Current Utilization)
```

**Example:**
```
Base Capacity: 1000 patients/year at 75% utilization
At 100% utilization: 1000 × (100/75) = 1333 patients/year
```

### Assumption 3: Future Growth Distribution
**Assumption:** Future demand growth is distributed across consultant and non-consultant services in the same proportion as current demand.

**Rationale:** If consultants currently handle 70% of demand, we assume they'll continue to handle 70% of future demand growth.

---

## Calculation Methodology (Simplified in V2.0)

### Step 1: Calculate Current Utilization

From **Dashboard API** metrics:

```javascript
// Get target (whichever is not null)
const target = metric.target ?? metric.benchmark;
const actual = metric.actual;

// Calculate utilization
const currentUtilization = (actual / target) × 100;
```

**Outpatients Example:**
```
Actual Patients Per Clinic: 7.5
Target Patients Per Clinic: 10.0
Current Utilization = (7.5 / 10.0) × 100 = 75%
```

**Theatres Example:**
```
Actual Patients Per Session: 3.2
Target Patients Per Session: 4.0
Current Utilization = (3.2 / 4.0) × 100 = 80%
```

---

### Step 2: Calculate Current Capacity

From **Forecasting Baseline API** (using 12-month actuals):

**Outpatients:**
```
Consultant Capacity = staff.consultants × productivity.consultantPatientsPerYear
Non-Consultant Capacity = staff.nonConsultants × productivity.nonConsultantPatientsPerYear
Total Capacity = Consultant Capacity + Non-Consultant Capacity
```

**Theatres:**
```
Consultant Capacity = staff.consultants × productivity.consultantPatientsPerYear
```

**Example:**
```
5 consultants × 1000 patients/year = 5000 patients/year capacity
3 non-consultants × 600 patients/year = 1800 patients/year capacity
Total = 6800 patients/year
```

---

### Step 3: Project Future Demand

For each year N in the projection:

```
Year N Demand = Current Demand × (1 + Annual Growth Rate)^N
Additional Demand (Year N) = Year N Demand - Current Demand
```

**Example (5-year projection with 5% annual growth):**
```
Current Demand = 1,828 patients/year
Year 5 Demand = 1,828 × (1.05)^5 = 1,828 × 1.276 = 2,333 patients/year
Additional Demand = 2,333 - 1,828 = 505 patients/year
```

---

### Step 4: Calculate Required Staff (with Adjustable Utilization)

**Formula:**
```
Adjusted Capacity Per Staff = Base Capacity Per Staff × (Target Utilization / Current Utilization)

Required Staff = Future Demand / Adjusted Capacity Per Staff
```

**Outpatients Example:**
```
Current State:
- 5 consultants at 1000 patients/year each (at 75% utilization)
- Future demand: 7000 patients

At 75% Utilization (Current):
- Capacity per consultant: 1000 patients/year
- Required: 7000 / 1000 = 7 consultants
- Additional needed: 7 - 5 = +2 consultants

At 100% Utilization:
- Adjusted capacity: 1000 × (100/75) = 1333 patients/year per consultant
- Required: 7000 / 1333 = 5.25 → 6 consultants
- Additional needed: 6 - 5 = +1 consultant

Savings from efficiency improvement: 1 consultant
```

**Theatres Example:**
```
Current State:
- 4 consultants at 450 patients/year each (at 80% utilization)
- Future demand: 2400 patients

At 80% Utilization (Current):
- Capacity per consultant: 450 patients/year
- Required: 2400 / 450 = 5.33 → 6 consultants
- Additional needed: +2 consultants

At 100% Utilization:
- Adjusted capacity: 450 × (100/80) = 562.5 patients/year per consultant
- Required: 2400 / 562.5 = 4.27 → 5 consultants
- Additional needed: +1 consultant

Savings from efficiency improvement: 1 consultant
```

---

### Step 5: Calculate Capacity Gap

```
Capacity Gap (Year N) = Year N Demand - Current Staff Capacity
```

**Example:**
```
Current Staff Capacity: 6800 patients/year
Year 5 Demand: 8840 patients/year
Capacity Gap: 2040 patients/year cannot be served without new staff
```

---

## User Interface

### Utilization Slider

Users can adjust the target utilization from current (e.g., 75%) to 100% using an interactive slider.

**Display shows:**
- Current utilization percentage
- Selected target utilization
- Efficiency improvement percentage
- Updated staffing requirements in real-time

### Projection Display Example

```
Specialty: Orthopaedics
Year 5 Projections at 85% Utilization:

Required Staff: 6 / 3 (Consultants / Non-consultants)
Additional Staff Needed: +1 / +0

Compared to Current Utilization (75%):
Saves 1 consultant through 13% efficiency improvement
```

---

## Backend API Implementation Notes

### Recommended Backend API Enhancements (IMPLEMENTED IN V2.0)

To improve accuracy, the Forecasting Baseline API should include:

```json
{
  "specialtyId": "ophthalmology",
  "consultants": {
    "count": 5,
    "clinics": {
      "actual": 137,      // Consultant clinics actually done
      "planned": 163      // Consultant clinics planned
    },
    "patientsPerClinic": {
      "actual": 9.5,      // Actual average
      "target": 10.0      // Target average
    }
  },
  "nonConsultants": {
    "count": 3,
    "clinics": {
      "actual": 73,
      "planned": 87
    },
    "patientsPerClinic": {
      "actual": 7.2,
      "target": 8.5       // Different target for non-consultants
    }
  }
}
```

This would eliminate the need for Assumption 1 (proportional distribution) and provide more accurate projections.

---

## Questions for Backend Team

### Priority 1: Data Consistency Issue

**Question:** Why don't individual consultant clinic counts sum to specialty totals?

**Context:** 
- Specialty endpoint: `GET /api/dashboard/specialty/orthopaedics` shows 50 clinics done
- Same endpoint's consultants array sums to only 45 clinics
- This prevents us from using actual consultant-level data

**Needed:** Investigation and fix to ensure data consistency

### Priority 2: Forecasting Baseline API Enhancement

**Question:** Can the Forecasting Baseline API include consultant vs non-consultant clinic breakdowns?

**Current Structure:**
```json
{
  "productivity": {
    "consultantClinicsPerYear": 45,      // Average only
    "nonConsultantClinicsPerYear": 40    // Average only
  }
}
```

**Proposed Enhancement:**
```json
{
  "consultants": {
    "count": 5,
    "clinics": {
      "actual": 137,
      "planned": 163
    },
    "patientsPerClinic": {
      "actual": 9.5,
      "target": 10.0
    }
  },
  "nonConsultants": {
    "count": 3,
    "clinics": {
      "actual": 73,
      "planned": 87
    },
    "patientsPerClinic": {
      "actual": 7.2,
      "target": 8.5
    }
  }
}
```

**Benefit:** Eliminates need for proportional assumptions, increases accuracy

---

## Glossary

- **Actual Capacity:** The number of patients staff are currently seeing based on actual performance
- **Theoretical Capacity:** The number of patients staff could see if operating at 100% of planned clinics with target productivity
- **Utilization Rate:** Actual capacity as a percentage of theoretical capacity
- **Capacity Gap:** The shortfall between demand and what can be delivered with current staffing
- **Planned Clinics:** Clinics scheduled/planned in job plans
- **Actual Clinics:** Clinics that actually took place
- **Target/Benchmark Patients Per Clinic:** The goal for average patients seen per clinic
- **Actual Patients Per Clinic:** The actual average achieved
