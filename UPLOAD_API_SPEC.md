# Data Upload API Specification

## Overview
This document defines the API contract between the frontend and backend for the data upload functionality in HOPS.

## General Principles
- Frontend performs minimal validation (file type, size, basic format check)
- Backend handles all data processing, cleaning, and standardization
- Frontend shows data preview to user for confirmation
- All uploads require authentication
- We should follow the data structure outlined below. All documents should be expected as Excel worksheets, in either .xls, .xlsx, or .csv
- Documents will have the following column headers depending on document type:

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

Job Planning Data - Format 1 (Contracted hours by high-level category): 
Column headers:
- Consultant	
- Specialty	
- Grade	
- Group	
- Appointment	
- Contract Type	
- Due Date 	
- Status	
- Status Date	
- Start Date	
- End Date 	
- Attending/Working Weeks	
- Clinical Care Admin	
- Case Discussions	
- Advice and Referrals	
- Clinical Diagnostic Work	
- Emergency Department	
- Emergency Duties	
- MDT Meetings	
- Operating Sessions	
- Outpatient Activities	
- Public Health Duties	
- Unit Based Work	
- Ward Rounds	
- Travel DCC	
- Other DCC	
- Appraiser Duties	
- Audit	
- Clinical Governance	
- Clinical Management	
- CPD	
- EPA Education & Training	
- Management	
- Quality Improvement	
- Research	
- RPA Research	
- Travel SPA	
- Other SPA	
- Advocate Role	
- Appraisal Role	
- Caldicott Guardian	
- Clinical Audit	
- Clinical Governance	
- Directorate Lead Role	
- Director Role	
- EPA Education & Training Roles	
- Guardian of Safe Working Hours	
- Lead Clinician Role	
- RPA Research Roles	
- Travel ANR	
- Other ANR

Job Planning Data - Format 2 (Contracted hours and occurrence frequency by low-level activity): 
Column headers:
- Consultant	
- Specialty	
- Grade	
- Group	
- Appointment	
- Contract Type	
- Due Date 	
- Status	
- Status Date	
- Start Date	
- End Date 	
- Attending/Working Weeks	
- Activity Specialty	
- Site	
- Category	
- Type	
- Activity	
- Variant	
- Type of Working	
- On-Call Category	
- On-Call Supplement	
- Start Date	
- End Date 	
- Start Time	
- End Time	
- Schedule Type	
- Cycle Type	
- Cycle Length	
- Weeks	
- Months	
- Month Weeks	
- Monday	
- Tuesday	
- Wednesday	
- Thursday	
- Friday	
- Saturday	
- Sunday	
- Activity Length	
- Rota Frequency	
- Activity Starts On	
- Week Days	
- Weekend Days	
- Non-Working Days	
- Occurrences	
- WW/52	
- Core/APA/ATC	
- Protected?	
- Prospective Cover?	
- PAs per Week	
- Hours per Week


EPR Activity Data - Format Outpatients:
Column headers:
- speciality / TFC	
- Consultant	
- Resource code	
- Clinic	
- Clinic_2	
- Appointment_Type	
- Appointment Date and Time	
- Day of the week	
- Time of Day	
- Appointment Status	
- Virtual Appointment or Face to Face	
- New or Follow Up	
- Cancellation Date	
- Cancellation Reason	
- Clinic Day ID	
- Total Appointments per Clinic	
- Total Cancellations per Clinic	
- Total DNA	
- Total New	
- Total Follow-Up	
- Fully Cancelled


EPR Activity Data - Format Theatres:
Column headers:
- Treatment Function Code	
- Treatment Function Name	
- Session Type	
- Session Date	
- Session Code	
- Session Created Date	
- Consultant (session owner)	
- Consultant (responsible)	
- CONSULTANT SURGEON Present	
- Session Planned Start Time	
- Session Actual Start Time	
- Session Delay Reasons	
- Session Planned End Time	
- Session Actual End Time	
- Planned Break Duration	
- Session Planned Duration	
- Session Cancelled Flag	
- Session Cancelled Reason	
- Session Cancelled Date	
- Waiting List Initiative Flag	
- Case booked Date	
- Pre-op assessment date	
- Pre-op completed by	
- Pre-op delivery method	
- Planned Procedure Description	
- Planned Procedure Code	
- Time Event: Into Anaes	
- Time Event: Induction	
- Time Event: Into Theatre	
- Time Event: Incision	
- Time Event: Closure	
- Time Event: Out of Theatre	
- Time Event: Into Recovery	
- Procedure Abandoned Flag	
- Primary Anaesthetist Grade	
- Primary surgeon name	
- Primary Surgeon Grade	
- Emergency Case Flag	
- Procedure Cancelled Flag	
- Cancellation Date	
- Cancellation Description	
- Cancellation Type	
- Private Patient	
- Operation Type NHS or Private	
- Admission Type	
- Definitive Anaesthetic	
- Supplemental Anaesthetic	
- Case_Surgical Case Specialty	
- Primary OPCS Code	
- OPCS Code 2	
- OPCS Code 3	
- OPCS Code 4





