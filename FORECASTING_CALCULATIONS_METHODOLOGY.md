# Demand Forecasting - Calculation Methodology

**Document Version:** 1.0  
**Last Updated:** February 8, 2026  
**Purpose:** Document the methodology, assumptions, and calculations used in the Demand Forecasting feature

---

## Executive Summary

This document explains how Omnia calculates future staffing requirements for demand forecasting.

### Key Findings

1. **Data Quality Issue Identified** - Individual consultant clinics don't sum to specialty totals (e.g., Orthopaedics: 99 individual sum of clinics run by consultants/non-consultants vs 51 is specialty total supposed to have run). This prevents using actual data.

2. **Two Scenarios Calculated:**
   - **Scenario A:** Maintain current productivity (realistic)
   - **Scenario B:** Achieve 100% utilization (aspirational)

3. **Action Required:** Backend team needs to investigate why consultant-level data doesn't aggregate correctly. Once fixed, we can eliminate proportional estimates and significantly improve accuracy.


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
```json
{
  "specialtyId": "ophthalmology",
  "name": "Ophthalmology",
  "consultantCount": 5,
  "nonConsultantCount": 3,
  "metrics": {
    "clinicsDone": {
      "actual": 210,      // Clinics actually conducted
      "planned": 250      // Clinics that were planned/scheduled
    },
    "patientsPerClinic": {
      "actual": 8.2,      // Average patients actually seen per clinic
      "benchmark": 10.0   // Target patients per clinic (from specialty targets)
    }
  }
}
```

**Key Point:** These metrics are **aggregated** across all consultants and non-consultants in the specialty.

### From Forecasting Baseline API
```json
{
  "specialtyId": "ophthalmology",
  "staff": {
    "consultants": 5,
    "nonConsultants": 3
  },
  "productivity": {
    "consultantClinicsPerYear": 45,      // Average annual clinics per consultant
    "nonConsultantClinicsPerYear": 40,   // Average annual clinics per non-consultant
    "consultantPatientsPerClinic": 9.5,  // Average patients per consultant clinic
    "nonConsultantPatientsPerClinic": 7.2 // Average patients per non-consultant clinic
  }
}
```

**Key Point:** These are **averages** - individual consultants may have different clinic loads based on their job plans.

---

## Key Assumptions

Total Clinic Capacity = (Consultants × ConsultantClinicsPerYear) + (NonConsultants × NonConsultantClinicsPerYear)
```

**Example:**
```
Total Capacity = (5 × 45) + (3 × 40) = 225 + 120 = 345 clinics/year
Consultant Proportion = 225 / 345 = 65.2%
Non-Consultant Proportion = 120 / 345 = 34.8%
```

**IMPORTANT NOTE:**

The Dashboard API's Specialty-level endpoint (`GET /api/dashboard/specialty/{specialtyId}`) includes a `consultants` array with individual consultant data, plus a row for non-consultant clinics. In theory, we could aggregate these to get:

```
Consultant Clinics (Actual) = SUM(clinicsDone.actual for all consultant rows)
Consultant Clinics (Planned) = SUM(clinicsDone.planned for all consultant rows)

Non-Consultant Clinics (Actual) = Non-consultant row clinicsDone.actual
Non-Consultant Clinics (Planned) = Non-consultant row clinicsDone.planned
```

**Current Issue:** As observed in Orthopaedics (50 clinics done, 51 planned at specialty level), when summing the individual consultant rows plus the non-consultant row, the totals **do not currently match** the specialty-level aggregate.

**Action Required:** Backend team to investigate and fix data consistency issue:
- Verify that SUM(consultant clinics) + non-consultant clinics = specialty total clinics
- Ensure planned and actual clinic counts are correctly aggregated
- Once fixed, Assumption 1 can be eliminated entirely in favor of actual data


### Assumption 2: Future Growth Distribution
**Assumption:** Future demand growth is distributed across consultant and non-consultant services in the same proportion as current demand.

**Rationale:** If consultants currently handle 70% of demand, we assume they'll continue to handle 70% of future demand growth.

---

## Calculation Methodology

### Step 1: Calculate Current Specialty-Level Utilization

#### 1.1 Split Aggregate Clinics by Staff Type

```
Consultant Clinics (Actual) = Total Clinics Done × Consultant Proportion
Consultant Clinics (Planned) = Total Clinics Planned × Consultant Proportion

Non-Consultant Clinics (Actual) = Total Clinics Done × Non-Consultant Proportion
Non-Consultant Clinics (Planned) = Total Clinics Planned × Non-Consultant Proportion
```

#### 1.2 Calculate Annual Capacity

**Current Actual Capacity** (what staff are actually delivering):
```
Consultant Actual Capacity (annual) = 
  Consultant Clinics (Actual) × Consultant Patients Per Clinic (Actual)

Non-Consultant Actual Capacity (annual) = 
  Non-Consultant Clinics (Actual) × Non-Consultant Patients Per Clinic (Actual)

Total Actual Capacity = Consultant Actual Capacity + Non-Consultant Actual Capacity
```

**Current Theoretical Capacity** (what staff could deliver at 100% utilization):
```
Consultant Theoretical Capacity (annual) = 
  Consultant Clinics (Planned) × Target Patients Per Clinic

Non-Consultant Theoretical Capacity (annual) = 
  Non-Consultant Clinics (Planned) × Target Patients Per Clinic

Total Theoretical Capacity = Consultant Theoretical Capacity + Non-Consultant Theoretical Capacity
```

**Example:**
```
Given:
- Consultant Clinics (Actual) = 137
- Consultant Patients Per Clinic (Actual) = 9.5
- Target Patients Per Clinic = 10.0

Consultant Actual Capacity = 137 × 9.5 = 1,302 patients/year
Consultant Theoretical Capacity = 163 × 10.0 = 1,630 patients/year

Non-Consultant Actual Capacity = 73 × 7.2 = 526 patients/year
Non-Consultant Theoretical Capacity = 87 × 10.0 = 870 patients/year

Total Actual Capacity = 1,302 + 526 = 1,828 patients/year
Total Theoretical Capacity = 1,630 + 870 = 2,500 patients/year
```

#### 1.3 Calculate Current Utilization Rate

```
Current Utilization = (Total Actual Capacity / Total Theoretical Capacity) × 100
```

**Example:**
```
Current Utilization = (1,828 / 2,500) × 100 = 73.1%
```

**Interpretation:**
- **73.1%** means staff are operating at 73% of their theoretical maximum capacity
- There's **26.9%** spare capacity if productivity improved to target levels

---

### Step 2: Calculate Average Productivity Per Staff Member

#### 2.1 Average Actual Productivity
```
Average Actual Productivity Per Consultant = 
  Consultant Actual Capacity / Number of Consultants

Average Actual Productivity Per Non-Consultant = 
  Non-Consultant Actual Capacity / Number of Non-Consultants
```

**Example:**
```
Average Actual Productivity Per Consultant = 1,302 / 5 = 260 patients/year
Average Actual Productivity Per Non-Consultant = 526 / 3 = 175 patients/year
```

#### 2.2 Average Theoretical Productivity
```
Average Theoretical Productivity Per Consultant = 
  Consultant Theoretical Capacity / Number of Consultants

Average Theoretical Productivity Per Non-Consultant = 
  Non-Consultant Theoretical Capacity / Number of Non-Consultants
```

**Example:**
```
Average Theoretical Productivity Per Consultant = 1,630 / 5 = 326 patients/year
Average Theoretical Productivity Per Non-Consultant = 870 / 3 = 290 patients/year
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

### Step 4: Calculate Required Additional Staff

We calculate two scenarios:

#### Scenario A: Maintaining Current Utilization (Realistic)

Assumes staff continue to operate at current productivity levels (e.g., 73% utilization).

```
Additional Consultants Needed = 
  (Additional Demand × Consultant Proportion) / Average Actual Productivity Per Consultant

Additional Non-Consultants Needed = 
  (Additional Demand × Non-Consultant Proportion) / Average Actual Productivity Per Non-Consultant
```

**Example:**
```
Additional Consultant Patients = 505 × 0.652 = 329 patients
Additional Non-Consultant Patients = 505 × 0.348 = 176 patients

Additional Consultants = 329 / 260 = 1.27 → Round up to 2 consultants
Additional Non-Consultants = 176 / 175 = 1.00 → Round up to 1 non-consultant
```

**Total Additional Staff: +2 consultants, +1 non-consultant**

#### Scenario B: Achieving 100% Utilization (Aspirational)

Assumes staff achieve target productivity levels (100% utilization).

```
Additional Consultants Needed = 
  (Additional Demand × Consultant Proportion) / Average Theoretical Productivity Per Consultant

Additional Non-Consultants Needed = 
  (Additional Demand × Non-Consultant Proportion) / Average Theoretical Productivity Per Non-Consultant
```

**Example:**
```
Additional Consultants = 329 / 326 = 1.01 → Round up to 2 consultants
Additional Non-Consultants = 176 / 290 = 0.61 → Round up to 1 non-consultant
```

**Total Additional Staff: +2 consultants, +1 non-consultant**

**Potential Savings:**
```
Savings = Scenario A Staff - Scenario B Staff
= (2 + 1) - (2 + 1) = 0 staff in this example

(Note: Savings would be larger with lower current utilization rates or higher demand growth)
```

---

### Step 5: Calculate Capacity Gap

```
Capacity Gap (Year N) = 
  Year N Demand - (Current Staff Capacity at Current Productivity)
```

**Example:**
```
Current Staff Capacity = 1,828 patients/year (with current productivity)
Year 5 Demand = 2,333 patients/year
Capacity Gap = 2,333 - 1,828 = 505 patients/year cannot be served without new staff
```

--

### Recommended Backend API Enhancements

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
