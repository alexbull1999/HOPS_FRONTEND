# Data Upload API Specification

## Overview
This document defines the API contract between the frontend and backend for the data upload functionality in HOPS.

## General Principles
- Frontend performs minimal validation (file type, size, basic format check)
- Backend handles all data processing, cleaning, and standardization
- Frontend shows data preview to user for confirmation
- All uploads require authentication
- We should follow the data structure outlined below

Demand Forecasting Data:
Column headers: 
- CalMonthYear	
- FiscalYear	
- TreatmentFunctionCode	
- TreatmentFunction	
- Directorate	
- POD1	
- POD2	
- POD 
- Name	
- Value	
- Measure

Job Planning Data: 





