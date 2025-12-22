# Activity Planning Upload Integration - Implementation Summary

## Overview

Successfully integrated Activity Planning as the 6th data type in the HOPS upload system. This upload goes to a **separate import service** (not the main backend) as specified by your cofounder's integration guide.

---

## ✅ What Was Implemented

### 1. **Upload Service Updates** (`src/services/upload.js`)

#### Added Activity Planning Constants:
- New data type: `DATA_TYPES.ACTIVITY_PLANNING = 'activity-planning'`
- Expected columns for validation:
  - `Cal Month/Year`
  - `Fiscal Year`
  - `Treatment/Function`
  - `Treatment/Function.1`
  - `POD1`
  - `Value`

#### Added Display Information:
```javascript
{
  label: 'Activity Planning',
  description: 'Monthly activity plans by specialty and POD metric',
  frequency: 'Monthly',
  columnCount: 6,
  excelOnly: true // Only Excel files allowed
}
```

#### Enhanced File Validation:
- Updated `validateFileClientSide()` to accept optional `dataType` parameter
- Activity Planning now restricted to **Excel files only** (.xls, .xlsx)
- **Maximum file size: 50MB** (vs 500MB for other types)
- Clear error messages for invalid file types

#### Created Upload Function:
- New `uploadActivityPlanning(file, trustId)` function
- **Routes to separate import service URL** (not main backend)
- Uses `fetch` API with `credentials: 'include'` for cookie-based auth
- Validates file type (Excel only) and size (50MB max)
- Requires `trust_id` as a form field
- Returns different response format: `{ success, message, import_job_id, records_imported }`

**Import Service URL:**
```
https://hops-import-service.purplesand-82617564.uksouth.azurecontainerapps.io/api/import/activity-planning/upload
```

---

### 2. **Data Type Selector** (`src/components/upload/DataTypeSelector.jsx`)

#### Added 6th Tile:
- **Icon:** `CalendarCheck` (from lucide-react)
- **Color:** Orange theme
- **Label:** "Activity Planning"
- **Description:** "Monthly activity plans by specialty and POD metric"
- **Frequency:** Monthly
- **Expected Columns:** 6

---

### 3. **File Uploader** (`src/components/upload/FileUploader.jsx`)

#### Dynamic File Requirements:
- Now accepts `dataType` prop from wizard
- Dynamically displays accepted formats based on data type:
  - **Activity Planning:** "XLS, XLSX (max 50MB)"
  - **Other types:** "CSV, XLS, XLSX (max 500MB)"
- Shows warning for Activity Planning: ⚠️ "Activity Planning only accepts Excel files"
- HTML file input `accept` attribute changes based on type
- Passes `dataType` to `validateFileClientSide()` for type-specific validation

---

### 4. **Upload Wizard** (`src/components/upload/UploadWizard.jsx`)

#### Updates:
- Passes `dataType={selectedDataType}` to `FileUploader` component
- No other changes needed - wizard flow works perfectly for Activity Planning

---

### 5. **Upload Hook** (`src/hooks/useUpload.js`)

#### Added Activity Planning Case:
- Imports `uploadActivityPlanning` function
- Imports `useAuth` hook to get `selectedTrustId`
- New case in upload switch statement:
  ```javascript
  case DATA_TYPES.ACTIVITY_PLANNING:
    if (!selectedTrustId) {
      throw new Error('Trust ID is required for Activity Planning upload. Please select a trust.');
    }
    return await uploadActivityPlanning(file, selectedTrustId);
  ```
- Automatically uses `selectedTrustId` from AuthContext
- Validates trust is selected before attempting upload

---

### 6. **Upload Page** (`src/pages/Upload.jsx`)

#### Updated Documentation:
- Page description now mentions Activity Planning
- Footer "Supported Data Types" list includes Activity Planning
- Maintains consistency with existing design

---

## 🔑 Key Features

### ✅ Separate Import Service
- Activity Planning uploads go to dedicated microservice
- URL: `https://hops-import-service.purplesand-82617564.uksouth.azurecontainerapps.io`
- **Does NOT use the main backend API**

### ✅ Excel-Only Validation
- Only `.xls` and `.xlsx` files accepted
- Client-side validation prevents CSV uploads
- Clear error messages guide users

### ✅ Trust ID Integration
- Automatically uses `selectedTrustId` from AuthContext
- No manual input required from users
- Validates trust is selected before upload

### ✅ Different Response Handling
- Supports import service response format:
  ```javascript
  {
    success: boolean,
    message: string,
    import_job_id: number,
    records_imported: number,
    error: string | null
  }
  ```

### ✅ Proper Authentication
- Uses `credentials: 'include'` to send HttpOnly cookies
- Compatible with Microsoft Entra ID authentication
- No manual token handling required

---

## 🔧 Environment Variable

### Required Environment Variable:
Add to your `.env.development` and `.env.production` files:

```bash
# Import Service URL (for Activity Planning uploads)
VITE_IMPORT_SERVICE_URL=https://hops-import-service.purplesand-82617564.uksouth.azurecontainerapps.io
```

**Note:** The code has a fallback to the production URL if the environment variable is not set, but it's best practice to define it explicitly.

---

## 📋 How It Works (User Flow)

1. **User navigates to Upload page** (`/upload`)
2. **Step 1 - Select Data Type:**
   - User sees 6 tiles including new "Activity Planning" tile
   - Clicks "Activity Planning" tile with orange CalendarCheck icon
3. **Step 2 - Upload File:**
   - Interface shows "Accepted formats: XLS, XLSX (max 50MB)"
   - Warning appears: "Activity Planning only accepts Excel files"
   - User drags/drops or selects Excel file
   - Client validates file type (Excel only) and size (50MB max)
4. **Step 3 - Preview Data:**
   - Excel file is parsed and preview shown
5. **Step 4 - Validate Columns:**
   - Checks for expected columns (Cal Month/Year, Fiscal Year, etc.)
6. **Step 5 - Confirm:**
   - Shows upload summary
7. **Upload:**
   - System gets `selectedTrustId` from AuthContext
   - Calls `uploadActivityPlanning(file, trustId)`
   - Sends to import service (not main backend)
   - FormData includes both `file` and `trust_id`
8. **Success:**
   - Shows records imported count
   - Displays import job ID for tracking
   - Option to upload another file or return to dashboard

---

## 🔒 Security

### Trust Isolation:
- Backend validates user has access to the specified `trust_id`
- Returns `403 Forbidden` if user doesn't have access to trust
- Frontend automatically includes user's selected trust

### Authentication:
- HttpOnly cookies sent automatically with `credentials: 'include'`
- No token exposure in JavaScript
- Secure cookie-based authentication

---

## 🧪 Testing Checklist

### Before Testing:
- [ ] Set `VITE_IMPORT_SERVICE_URL` in `.env.development`
- [ ] Ensure user is authenticated with Microsoft Entra ID
- [ ] Ensure user has a trust selected (`selectedTrustId` is set)

### Test Cases:
- [ ] Activity Planning tile appears on upload page (6th tile, orange)
- [ ] Clicking Activity Planning tile selects it correctly
- [ ] File uploader shows "XLS, XLSX (max 50MB)" for Activity Planning
- [ ] Warning message appears about Excel-only requirement
- [ ] CSV file upload is rejected with error
- [ ] Excel file (.xlsx) is accepted
- [ ] Excel file (.xls) is accepted
- [ ] File over 50MB is rejected with error
- [ ] Preview step works for Excel files
- [ ] Upload sends to import service (not main backend)
- [ ] Upload includes `trust_id` in form data
- [ ] Success response shows `records_imported` count
- [ ] Success response shows `import_job_id`
- [ ] Error from import service is displayed properly

### Error Scenarios:
- [ ] No trust selected → Shows error "Trust ID is required"
- [ ] Invalid file type → Shows error about Excel only
- [ ] File too large → Shows error about 50MB limit
- [ ] Backend returns 401 → Redirects to login
- [ ] Backend returns 403 → Shows "no access to trust" error
- [ ] Network error → Shows connection error message

---

## 📝 API Request Format

### Endpoint:
```
POST /api/import/activity-planning/upload
```

### Request:
```javascript
Content-Type: multipart/form-data

FormData:
  - file: [Excel file]
  - trust_id: [UUID string from selectedTrustId]
```

### Response (Success):
```json
{
  "success": true,
  "message": "Successfully imported 150 records.",
  "import_job_id": 123,
  "records_imported": 150,
  "error": null
}
```

### Response (Error):
```json
{
  "detail": "Error message here"
}
```

---

## 🎨 UI Changes

### Data Type Selector:
- Grid now shows **6 tiles** (was 5)
- New tile uses **orange color scheme**
- **CalendarCheck icon** distinguishes it from other types
- Layout responsive: maintains 3 columns on large screens

### File Uploader:
- **Dynamically shows requirements** based on selected data type
- Activity Planning shows: "Accepted formats: XLS, XLSX (max 50MB)"
- Other types show: "Accepted formats: CSV, XLS, XLSX (max 500MB)"
- Orange warning badge for Activity Planning

### Upload Page Footer:
- "Supported Data Types" list now includes Activity Planning
- Description mentions Activity Planning


## 📚 Files Modified

1. ✅ `src/services/upload.js` - Added constants, validation, and upload function
2. ✅ `src/hooks/useUpload.js` - Added Activity Planning case with trust ID
3. ✅ `src/components/upload/DataTypeSelector.jsx` - Added 6th tile
4. ✅ `src/components/upload/FileUploader.jsx` - Added type-specific validation
5. ✅ `src/components/upload/UploadWizard.jsx` - Pass dataType to FileUploader
6. ✅ `src/pages/Upload.jsx` - Updated descriptions

---

## ✨ Next Steps

### Optional Backend Sync:
After successful upload, your cofounder mentioned a sync endpoint:
```
POST /api/import/activity-planning/sync?trust_id={trust_id}&fiscal_year={fiscal_year}
```

This could be called automatically after upload success if needed. Let me know if you'd like to implement this!

### Import Job Tracking:
The response includes `import_job_id`. You could:
- Store this in state
- Show it in the success message
- Create a "View Import History" feature later

---

## 🎉 Summary

Activity Planning upload is now fully integrated as a **separate 6th data type** that:
- ✅ Uploads to the **dedicated import service** (not main backend)
- ✅ Only accepts **Excel files** (.xls, .xlsx)
- ✅ Has a **50MB file size limit**
- ✅ Automatically includes the user's **trust_id**
- ✅ Uses **secure cookie-based authentication**
- ✅ Has a distinct **orange themed UI** with CalendarCheck icon
- ✅ Provides clear **error messages and validation**

The implementation follows all requirements from your cofounder's integration guide and maintains consistency with your existing upload system! 🚀

