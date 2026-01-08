# Consultant Job Planning Upload Integration - Implementation Summary

## Overview

Successfully integrated Consultant Job Planning upload as a **consolidated single data type** that replaces the previous two separate formats (Format 1 and Format 2). The backend now expects a single Excel file with **two tabs**, and the upload goes to the **separate import service** (same as Activity Planning).

---

## ✅ What Was Implemented

### 1. **Consolidated Job Planning Type** (`src/services/upload.js`)

#### Before (2 separate types):
- `JOB_PLANNING_FORMAT_1` - High-level PA breakdowns
- `JOB_PLANNING_FORMAT_2` - Detailed scheduled activities

#### After (1 consolidated type):
- `JOB_PLANNING` - Single type expecting Excel with 2 tabs

#### New Data Type Configuration:
```javascript
{
  label: 'Consultant Job Planning',
  description: 'Consultant summary and scheduled activities (2 tabs required)',
  frequency: 'Annual',
  columnCount: '2 tabs',
  excelOnly: true,
  requiresTwoTabs: true,
}
```

### 2. **Upload Function** (`src/services/upload.js`)

#### Created `uploadJobPlanning()`:
- **Routes to import service** (NOT main backend)
- **Endpoint:** `POST /api/import/job-planning/upload`
- **URL:** env-variable
- **Authentication:** HttpOnly cookies (set during login via `/api/auth/set-cookie`)
- **File requirements:**
  - Excel only (.xls, .xlsx)
  - Maximum 50MB
  - Must contain 2 tabs
- **Form data:** `file` + `trust_id`

### 3. **Data Type Selector** (`src/components/upload/DataTypeSelector.jsx`)

#### Updates:
- **Removed:** Two separate job planning tiles
- **Added:** Single "Consultant Job Planning" tile (green, ClipboardList icon)
- **Special badge:** Shows "Requires 2 tabs" indicator
- **Metadata:** Changed "Expected Columns" to "Format: 2 tabs"

#### UI Features:
```jsx
{/* Special badge for two-tab requirement */}
{option.info.requiresTwoTabs && (
  <div className="mt-3 pt-3 border-t border-gray-200">
    <div className="flex items-center text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded">
      <svg>...</svg>
      <span>Requires 2 tabs</span>
    </div>
  </div>
)}
```

### 4. **File Uploader** (`src/components/upload/FileUploader.jsx`)

#### Enhanced for Two-Tab Requirement:
- **Detection:** Checks if `dataType === DATA_TYPES.JOB_PLANNING`
- **Excel-only validation:** Same as Activity Planning
- **Special warning banner:**

```jsx
{requiresTwoTabs && (
  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
    <p className="font-semibold mb-1">Excel file must contain 2 tabs:</p>
    <ul className="list-disc list-inside space-y-1 ml-2">
      <li><strong>Tab 1:</strong> "Job plan data - I" (consultant summary)</li>
      <li><strong>Tab 2:</strong> "Job plan data - II" (scheduled activities)</li>
    </ul>
  </div>
)}
```

#### Customized Help Text:
- Shows tab-specific tips for Job Planning
- Different from generic upload tips for other data types

### 5. **Upload Hook** (`src/hooks/useUpload.js`)

#### Simplified Switch Statement:
```javascript
case DATA_TYPES.JOB_PLANNING:
  if (!selectedTrustId) {
    throw new Error('Trust ID is required for Job Planning upload.');
  }
  return await uploadJobPlanning(file, selectedTrustId);
```

- **Removed:** Separate cases for Format 1 and Format 2
- **Added:** Single case for consolidated Job Planning
- **Requires:** `trust_id` from AuthContext (same as Activity Planning)

### 6. **Upload Page** (`src/pages/Upload.jsx`)

#### Updated Documentation:
- Footer now lists "Consultant Job Planning" instead of "Job Planning (Format 1 & 2)"
- Page description updated to mention consolidated format

---

## 🎯 How It Works

### User Flow:

1. **Select Data Type:**
   - User sees 5 tiles (Demand Forecast, **Consultant Job Planning**, EPR Outpatients, EPR Theatres, Activity Planning)
   - Job Planning tile shows "Requires 2 tabs" badge

2. **Upload File:**
   - Interface shows "Accepted formats: XLS, XLSX (max 50MB)"
   - Warning banner explains two-tab requirement with specific tab names
   - Help text provides tab-specific guidance

3. **File Validation:**
   - Client validates Excel file type and size
   - Backend validates two tabs exist with correct names

4. **Upload:**
   - System gets `selectedTrustId` from AuthContext
   - Calls `uploadJobPlanning(file, trustId)`
   - Sends to import service endpoint
   - Uses HttpOnly cookies for authentication

5. **Success:**
   - Shows: "Successfully imported X records (Y consultants, Z scheduled activities)"
   - Displays `import_job_id` and `records_imported`
   - Data automatically synced to Main Backend in background

---

## 📋 Excel File Requirements

### Required Structure:

**Tab 1: "Job plan data - I"** (or variations)
- Consultant summary with PA breakdowns
- **Required columns:** Consultant Name, Specialty Code, Start Date
- **Optional:** All PA columns, contract details, dates, etc.
- **Flexible matching:** Column names don't need exact match

**Tab 2: "Job plan data - II"** (or variations)
- Scheduled activities for consultants
- **Required columns:** Consultant Name, Activity Type
- **Optional:** Times, dates, scheduling details, etc.
- **Flexible matching:** Column names don't need exact match

**Note:** Backend uses flexible column matching, so variations like "Consultant Name" vs "Consultant" vs "Name" are accepted.

---

## 🔐 Authentication & Security

### Same as Activity Planning:

1. **Cookie Exchange on Login:**
   - Frontend calls `/api/auth/set-cookie` on both main backend and import service
   - MSAL token exchanged for HttpOnly cookies
   - **All tokens cleared from sessionStorage** immediately after exchange

2. **Upload Authentication:**
   - Uses HttpOnly cookies only (no Authorization header)
   - Browser automatically sends cookies with `credentials: 'include'`
   - No tokens accessible to JavaScript (XSS protection)

3. **Trust Isolation:**
   - Backend validates `trust_id` against user's memberships
   - Returns `403 Forbidden` if user doesn't have access to trust

---

## 🆚 Comparison: Job Planning vs Activity Planning

### Similarities:
- ✅ Both use import service (not main backend)
- ✅ Both require Excel files only
- ✅ Both have 50MB file size limit
- ✅ Both require `trust_id` from AuthContext
- ✅ Both use HttpOnly cookie authentication
- ✅ Both return same response format

### Differences:

| Feature | Job Planning | Activity Planning |
|---------|-------------|-------------------|
| **Endpoint** | `/api/import/job-planning/upload` | `/api/import/activity-planning/upload` |
| **Tabs Required** | 2 tabs (consultant summary + activities) | 1 tab (activity plans) |
| **Response Message** | "X records (Y consultants, Z activities)" | "X records" |
| **Tab Names** | "Job plan data - I" / "Job plan data - II" | Any single tab |
| **Data Type** | Consultant contracts and schedules | Monthly activity plans |

---

## 📚 Files Modified

1. ✅ `src/services/upload.js` - Consolidated types, new upload function
2. ✅ `src/hooks/useUpload.js` - Simplified to single job planning case
3. ✅ `src/components/upload/DataTypeSelector.jsx` - Single tile with two-tab badge
4. ✅ `src/components/upload/FileUploader.jsx` - Two-tab warning and help text
5. ✅ `src/pages/Upload.jsx` - Updated descriptions

---

## 🧪 Testing Checklist

### Before Testing:
- [ ] `VITE_IMPORT_SERVICE_URL` set in environment
- [ ] User authenticated with Microsoft Entra ID
- [ ] User has trust selected (`selectedTrustId` is set)
- [ ] Import service has `/api/auth/set-cookie` endpoint implemented
- [ ] Import service accepts frontend domain in CORS

### Test Cases:
- [ ] Single Job Planning tile appears (not two separate tiles)
- [ ] Tile shows "Requires 2 tabs" badge
- [ ] File uploader shows two-tab requirement warning
- [ ] Excel file accepted, CSV rejected
- [ ] File over 50MB rejected
- [ ] File without 2 tabs rejected with clear error
- [ ] File with correct 2 tabs uploads successfully
- [ ] Success shows consultant count and activity count
- [ ] Upload uses HttpOnly cookies (not Authorization header)

### Error Scenarios:
- [ ] No trust selected → "Trust ID is required" error
- [ ] Invalid file type → "Only Excel files supported" error
- [ ] Missing tabs → "Failed to parse Excel file" error
- [ ] Invalid tab names → Backend error with details
- [ ] 401 Unauthorized → Cookie not set, redirects to login
- [ ] 403 Forbidden → User doesn't have access to trust

---

## 🎉 Summary

Consultant Job Planning upload has been successfully integrated as a **consolidated single data type** that:

- ✅ **Replaces two separate formats** with one unified approach
- ✅ **Expects Excel with 2 tabs** (consultant summary + scheduled activities)
- ✅ **Uses import service** (not main backend)
- ✅ **Requires HttpOnly cookies** for authentication
- ✅ **Shows clear UI guidance** about two-tab requirement
- ✅ **Provides specific help text** for tab structure
- ✅ **Maintains security** by using cookie-only authentication

The implementation is consistent with Activity Planning while handling the unique two-tab requirement! 🚀

