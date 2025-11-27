# Admin Center API Fixes

## Problem
The Admin Center was calling incorrect API endpoints that resulted in 404 errors. The original implementation assumed a single `allowed-emails` endpoint would return all users, but the backend actually has two separate systems:

1. **Memberships** - Active users who have already logged in
2. **Allowed Emails** - Pending invites for users who haven't logged in yet

## Solution

### API Endpoint Changes

#### Updated Services (`src/services/admin.js`)

**BEFORE:**
- `GET /api/admin/allowed-emails` - Was trying to fetch all users (404 error)
- `PUT /api/admin/allowed-emails/{id}` - Update user role
- `DELETE /api/admin/allowed-emails/{id}` - Remove user

**AFTER:**
- `GET /admin/memberships` - Fetch active members ✅
- `PUT /admin/memberships/{membership_id}` - Update member role ✅
- `DELETE /admin/memberships/{membership_id}` - Revoke membership ✅
- `GET /admin/allowed-emails` - Fetch pending invites ✅
- `POST /admin/allowed-emails` - Send new invite ✅
- `DELETE /admin/allowed-emails/{id}` - Cancel invite ✅

**Key Changes:**
- Removed `/api` prefix (endpoints are now `/admin/...`)
- JWT token automatically scopes requests to user's trust
- No need to manually pass `trust_id` in most requests

### Hook Updates (`src/hooks/useAdminData.js`)

Added new hooks to handle both memberships and invites:

```javascript
// Fetch active members
useMemberships()

// Fetch pending invites  
useAllowedEmails()

// Update member role
useUpdateMembership()

// Revoke membership
useDeleteMembership()

// Cancel invite
useDeleteAllowedEmail()

// Send invite
useAddAllowedEmail()
```

### Admin Center Page Updates (`src/pages/AdminCenter.jsx`)

#### New Features:
1. **Two-Tab System**
   - **Members Tab**: Shows active users who have logged in
   - **Pending Invites Tab**: Shows users who have been invited but haven't logged in

2. **Enhanced Statistics**
   - Active Members count
   - Administrators count
   - Regular Users count
   - Pending Invites count

3. **Improved User Experience**
   - Tab navigation between Members and Pending Invites
   - Different messaging for revoking access vs canceling invites
   - Clear distinction between active members and pending invites
   - Can only edit roles for active members (not pending invites)

#### User Management Flow:

**Adding a User:**
1. Click "Add User" button
2. Enter email and select role (User/Admin)
3. Creates a pending invite in the "Pending Invites" tab
4. Once the user logs in, they automatically move to "Members" tab

**Managing Active Members:**
1. View in "Members" tab
2. Can edit role (User ↔ Admin)
3. Can revoke membership (except own membership)
4. Changes are immediate

**Managing Pending Invites:**
1. View in "Pending Invites" tab
2. Can cancel invite
3. Cannot edit role (must cancel and re-invite)

### Component Updates

#### UserTable (`src/components/admin/UserTable.jsx`)
- Made "Edit" button conditional (only shows for members, not invites)
- Updated tooltips to reflect membership vs invite actions

#### DeleteUserConfirmation (`src/components/admin/DeleteUserConfirmation.jsx`)
- Dynamic messaging based on whether user is a member or pending invite
- "Revoke Access" for members
- "Cancel Invite" for pending invites
- Different warning messages for each case

## API Integration Details

### Request Headers
All admin endpoints use the JWT token from the user's session cookie. The backend:
1. Extracts the JWT token
2. Identifies the user making the request
3. Checks if they have admin rights for their trust
4. Automatically scopes all operations to that trust

### Response Format

**Membership Object:**
```json
{
  "membership_id": "uuid",
  "user_email": "user@example.com",
  "user_first_name": "John",
  "user_last_name": "Doe",
  "role": "admin",
  "joined_at": "2024-01-01T00:00:00Z"
}
```

**Allowed Email Object:**
```json
{
  "id": "uuid",
  "email": "invited@example.com",
  "trust_id": "trust-uuid",
  "role": "user",
  "created_at": "2024-01-01T00:00:00Z"
}
```

## Testing

### Build Status: ✅ Success
- No linting errors
- Successfully builds for production
- All TypeScript/JSX checks pass

### To Test:
1. Log in as an admin user
2. Navigate to Admin Center from profile dropdown
3. Verify "Members" tab shows active users
4. Verify "Pending Invites" tab shows pending invites
5. Test inviting a new user
6. Test editing a member's role
7. Test revoking a membership
8. Test canceling an invite

## Notes

- Admin Center is only accessible to users with `role: 'admin'` for their trust
- Users cannot remove their own membership (protected by UI and should be protected by backend)
- All operations are scoped to the currently selected trust
- The backend handles authentication and authorization automatically via JWT

