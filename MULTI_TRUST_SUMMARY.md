# Multi-Trust Implementation - Complete ✅

## 🎯 What Was Built

Your frontend now fully supports users with multiple trust memberships! Here's what's been implemented:

---

## ✅ Changes Made

### 1. **AuthContext Enhanced** (`src/context/AuthContext.jsx`)
- ✅ Stores `memberships` array from `/auth/set-token` response
- ✅ Stores `selectedTrustId` in both state and localStorage
- ✅ **Auto-selects trust** if user has only ONE membership
- ✅ Provides `selectTrust(trustId)` function to switch trusts
- ✅ Exposes `needsTrustSelection` flag for routing logic
- ✅ Clears trust data on logout

**New properties available via `useAuth()`:**
```javascript
const {
  memberships,        // Array of trust memberships
  selectedTrustId,    // Currently selected trust ID (string)
  selectedTrust,      // Full membership object
  selectTrust,        // Function to select a trust
  needsTrustSelection // Boolean: true if user needs to pick
} = useAuth();
```

### 2. **Trust Selector Page** (`src/pages/TrustSelector.jsx`)
- ✅ Beautiful UI for selecting a trust
- ✅ Shows trust name, role, and status
- ✅ Redirects to dashboard after selection
- ✅ Auto-redirects if only one trust

### 3. **Trust Switcher Component** (`src/components/common/TrustSwitcher.jsx`)
- ✅ Dropdown for switching between trusts
- ✅ Shows current trust with icon
- ✅ Only displays for multi-trust users
- ✅ Can be added to dashboard header

### 4. **Protected Route Updated** (`src/components/auth/ProtectedRoute.jsx`)
- ✅ Redirects to `/trust-selector` if needed
- ✅ Prevents access to dashboard until trust selected

### 5. **Routes Added** (`src/App.jsx`)
- ✅ `/trust-selector` route added as protected route

---

## 🔄 User Flow

### Single Trust User (Most Common):
```
Login → AuthCallback → [Auto-select trust] → Dashboard
```
No extra steps! Seamless experience.

### Multi-Trust User (Edge Case):
```
Login → AuthCallback → Trust Selector → Dashboard
                           ↓
                    [Can switch anytime via dropdown]
```

---

## 💻 How to Use in Your Dashboard

### Step 1: Add TrustSwitcher to Dashboard Header

```jsx
import TrustSwitcher from '../components/common/TrustSwitcher';
import UserProfileDropdown from '../components/common/UserProfileDropdown';

export default function DashboardHeader() {
  return (
    <header>
      <div className="flex items-center justify-between">
        <Logo />
        
        <div className="flex items-center gap-3">
          {/* Add Trust Switcher */}
          <TrustSwitcher />
          <UserProfileDropdown />
        </div>
      </div>
    </header>
  );
}
```

### Step 2: Include `trustId` in ALL Dashboard API Calls

**IMPORTANT:** Every dashboard API call must now include the `trustId` parameter:

```javascript
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { selectedTrustId } = useAuth();

  // Example: Fetch trust data
  const fetchDashboardData = async () => {
    const response = await api.get('/api/dashboard/trust', {
      params: {
        trustId: selectedTrustId,  // ← Include this!
        tab: 'outpatients',
        dateRange: 'current'
      }
    });
    return response.data;
  };

  // All your API calls need trustId
  const fetchSpecialtyData = async (specialtyId) => {
    const response = await api.get(`/api/dashboard/specialty/${specialtyId}`, {
      params: {
        trustId: selectedTrustId,  // ← Include this!
        tab: 'outpatients',
        dateRange: 'current'
      }
    });
    return response.data;
  };
}
```

### Step 3: Guard Against Missing Trust

```jsx
export default function Dashboard() {
  const { selectedTrustId, selectedTrust } = useAuth();

  if (!selectedTrustId) {
    return (
      <div>
        <p>Please select a trust to view the dashboard</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Dashboard - {selectedTrust.trust_name}</h1>
      {/* Your dashboard content */}
    </div>
  );
}
```

---

## 🔐 Backend Changes Required

Your backend developer needs to update **ALL dashboard endpoints** to:

### 1. Accept `trustId` Query Parameter

**Old:**
```
GET /api/dashboard/trust?tab=outpatients&dateRange=current
```

**New:**
```
GET /api/dashboard/trust?trustId={trustId}&tab=outpatients&dateRange=current
```

### 2. Validate User Has Access

```python
# Pseudocode example
@app.get("/api/dashboard/trust")
def get_trust_data(trustId: str, session: Session):
    user = session.user
    
    # Check if user has access to this trust
    has_access = db.query(UserTrust).filter(
        UserTrust.user_id == user.id,
        UserTrust.trust_id == trustId,
        UserTrust.status == "ACTIVE"
    ).exists()
    
    if not has_access:
        return {"success": False, "error": {"code": "FORBIDDEN"}}
    
    # Return data for this trust
    return {"success": True, "data": {...}}
```

### 3. Filter ALL Data by trustId

Every query should include:
```sql
WHERE trust_id = :trustId
```

---

## 📋 Updated API Endpoints

### All endpoints now require `trustId` parameter:

1. **GET /api/dashboard/trust**
   - Query params: `trustId`, `tab`, `dateRange`

2. **GET /api/dashboard/specialty/{id}**
   - Query params: `trustId`, `tab`, `dateRange`

3. **GET /api/dashboard/consultant/{id}**
   - Query params: `trustId`, `tab`, `dateRange`

4. **GET /api/dashboard/trend**
   - Query params: `trustId`, `level`, `id`, `metric`, `tab`, `dateRange`

---

## 🧪 Testing Checklist

### Before Going Live:

**Single Trust Users:**
- [ ] Login successfully redirects to dashboard
- [ ] Trust is auto-selected (check localStorage)
- [ ] Dashboard loads data correctly
- [ ] TrustSwitcher doesn't appear (only 1 trust)

**Multi-Trust Users:**
- [ ] Login redirects to trust selector
- [ ] Can select a trust from the list
- [ ] Dashboard loads with selected trust data
- [ ] TrustSwitcher appears in header
- [ ] Can switch between trusts
- [ ] Data refreshes when switching
- [ ] Selected trust persists on page refresh

**Security:**
- [ ] Backend validates trustId for every request
- [ ] Backend returns 403 if user lacks access
- [ ] Cannot manually change trustId to see other trust's data

---

## 📊 Auth Response Structure

Your backend's `/auth/set-token` response now includes:

```json
{
  "message": "Token stored successfully",
  "user": {
    "id": "1234567890",
    "email": "user@hospital.com",
    "given_name": "John",
    "family_name": "Doe",
    "memberships": [
      {
        "trust_id": "trust-uuid-1",
        "trust_name": "Imperial College Healthcare NHS Trust",
        "role": "ADMIN",
        "status": "ACTIVE"
      },
      {
        "trust_id": "trust-uuid-2",
        "trust_name": "Chelsea and Westminster NHS Trust",
        "role": "USER",
        "status": "ACTIVE"
      }
    ]
  }
}
```

---

## 💾 LocalStorage Structure

The frontend stores:

```javascript
// Array of memberships
localStorage.getItem('user_memberships');
// → '[{"trust_id": "...", "trust_name": "...", ...}]'

// Currently selected trust ID
localStorage.getItem('selected_trust_id');
// → 'trust-uuid-1'
```

This persists across page refreshes and browser sessions.

---

## 🎨 Components You Can Use

### 1. TrustSwitcher (for dashboard header)
```jsx
import TrustSwitcher from '../components/common/TrustSwitcher';
<TrustSwitcher />
```

### 2. Trust Selection Page (automatic)
Automatically shown when user needs to pick a trust.

### 3. useAuth Hook
```jsx
import { useAuth } from '../context/AuthContext';

const {
  selectedTrustId,    // "trust-uuid-1"
  selectedTrust,      // {trust_id, trust_name, role, status}
  memberships,        // [{...}, {...}]
  selectTrust,        // (trustId) => boolean
  needsTrustSelection // boolean
} = useAuth();
```

---

## 🚨 Important Notes

1. **Always include `trustId` in API calls** - The backend won't know which trust to query without it

2. **Backend MUST validate** - Check user has access to the trustId they're requesting

3. **Single trust users** - Experience is unchanged (auto-selected)

4. **localStorage persistence** - Selected trust persists across sessions

5. **Switching trusts** - Data will automatically refresh (implement refetch logic)

---

## 📁 Files Created

- `/src/pages/TrustSelector.jsx` - Trust selection page
- `/src/components/common/TrustSwitcher.jsx` - Trust switcher dropdown
- `MULTI_TRUST_IMPLEMENTATION_GUIDE.md` - Detailed implementation guide
- `MULTI_TRUST_SUMMARY.md` - This summary

## 📝 Files Modified

- `/src/context/AuthContext.jsx` - Added trust management
- `/src/components/auth/ProtectedRoute.jsx` - Added trust selection flow
- `/src/App.jsx` - Added trust selector route

---

## ✅ What's Left To Do

### Frontend:
1. Add `<TrustSwitcher />` to your dashboard header
2. Include `selectedTrustId` in all your dashboard API calls
3. Test with both single and multi-trust users

### Backend:
1. Add `trustId` query parameter to all dashboard endpoints
2. Validate user has access to requested trust
3. Filter all data by trustId
4. Return 403 if user doesn't have access
5. Test with multiple trust scenarios

---

## 🎉 Benefits

✅ **Secure** - Users can only access trusts they belong to  
✅ **Flexible** - Supports 1 to N trusts per user  
✅ **Seamless** - Single-trust users see no difference  
✅ **Persistent** - Selection remembered across sessions  
✅ **User-Friendly** - Easy to switch between trusts

---

## 📚 Documentation

- **Detailed Guide:** `MULTI_TRUST_IMPLEMENTATION_GUIDE.md`
- **This Summary:** `MULTI_TRUST_SUMMARY.md`
- **Original Dashboard API Spec:** You'll need to update this with `trustId` parameter

---

## Questions?

Refer to:
- `MULTI_TRUST_IMPLEMENTATION_GUIDE.md` for code examples
- Component files for implementation details
- AuthContext for available properties

**Everything is set up and ready to go!** Just add the TrustSwitcher to your dashboard and include `selectedTrustId` in your API calls. 🚀

