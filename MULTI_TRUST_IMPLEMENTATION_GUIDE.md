# Multi-Trust Implementation Guide

## 🎯 Overview

This guide shows how to implement multi-trust support in the HOPS dashboard. Users can now belong to multiple trusts and switch between them.

---

## ✅ What's Already Been Set Up

### 1. **AuthContext Updates** ✅
- Stores `memberships` array from auth response
- Stores `selectedTrustId` in state and localStorage
- Auto-selects trust if user has only one membership
- Provides `selectTrust(trustId)` function
- Exposes `needsTrustSelection` flag

### 2. **Trust Selector Page** ✅
- `/trust-selector` route for multi-trust users
- Shows list of trusts to choose from
- Automatically redirects if only one trust

### 3. **Trust Switcher Component** ✅
- Dropdown for switching between trusts
- Can be added to dashboard header
- Only shows for multi-trust users

### 4. **Protected Route Updates** ✅
- Automatically redirects to trust selector if needed
- Prevents access until trust is selected

---

## 🔨 How to Use in Your Dashboard

### Step 1: Add TrustSwitcher to Your Dashboard Header

In your dashboard navigation/header component:

```jsx
import TrustSwitcher from '../components/common/TrustSwitcher';
import UserProfileDropdown from '../components/common/UserProfileDropdown';

export default function DashboardHeader() {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <Logo />
          <h1>HOPS Dashboard</h1>
        </div>

        {/* Right side: Trust Switcher + User Profile */}
        <div className="flex items-center gap-3">
          <TrustSwitcher /> {/* Add this */}
          <UserProfileDropdown />
        </div>
      </div>
    </header>
  );
}
```

### Step 2: Use `selectedTrustId` in API Calls

When making dashboard API calls, include the trustId:

```jsx
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { selectedTrustId } = useAuth();

  // Example API call with trustId
  const fetchDashboardData = async () => {
    if (!selectedTrustId) {
      console.log('No trust selected yet');
      return;
    }

    const response = await api.get('/api/dashboard/trust', {
      params: {
        trustId: selectedTrustId,  // Include trustId
        tab: 'outpatients',
        dateRange: 'current'
      }
    });
    
    return response.data;
  };
}
```

### Step 3: Update Your Dashboard Service

If you're using a service layer, update it to accept trustId:

```javascript
// services/dashboard.js

export const getTrustData = async (trustId, tab, dateRange) => {
  if (!trustId) {
    throw new Error('Trust ID is required');
  }

  const response = await api.get('/api/dashboard/trust', {
    params: { trustId, tab, dateRange }
  });
  
  return response.data;
};

export const getSpecialtyData = async (trustId, specialtyId, tab, dateRange) => {
  if (!trustId) {
    throw new Error('Trust ID is required');
  }

  const response = await api.get(`/api/dashboard/specialty/${specialtyId}`, {
    params: { trustId, tab, dateRange }
  });
  
  return response.data;
};
```

### Step 4: Update React Query Hooks (if using)

```javascript
// hooks/useDashboardData.js

export const useTrustData = (trustId, tab, dateRange) => {
  return useQuery({
    queryKey: ['dashboard', 'trust', trustId, tab, dateRange],
    queryFn: () => getTrustData(trustId, tab, dateRange),
    enabled: !!trustId, // Only fetch when trustId is available
    staleTime: 2 * 60 * 1000,
  });
};
```

### Step 5: Use in Dashboard Component

```jsx
import { useAuth } from '../context/AuthContext';
import { useTrustData } from '../hooks/useDashboardData';

export default function Dashboard() {
  const { selectedTrustId, selectedTrust } = useAuth();
  const { data, isLoading, error } = useTrustData(
    selectedTrustId,
    'outpatients',
    'current'
  );

  if (!selectedTrustId) {
    return <div>Please select a trust</div>;
  }

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage>{error.message}</ErrorMessage>;

  return (
    <div>
      <h1>Dashboard - {selectedTrust?.trust_name}</h1>
      {/* Your dashboard content */}
    </div>
  );
}
```

---

## 🔄 User Flow

### Single Trust User:
1. Login → AuthCallback → **Auto-select trust** → Dashboard

### Multi-Trust User:
1. Login → AuthCallback → **Trust Selector** (choose trust) → Dashboard
2. Can switch trusts anytime via TrustSwitcher dropdown

---

## 🔐 Backend API Changes Required

All dashboard endpoints now need a `trustId` query parameter:

### Updated Endpoint Examples:

```
GET /api/dashboard/trust?trustId={trustId}&tab={tab}&dateRange={dateRange}
GET /api/dashboard/specialty/{id}?trustId={trustId}&tab={tab}&dateRange={dateRange}
GET /api/dashboard/consultant/{id}?trustId={trustId}&tab={tab}&dateRange={dateRange}
```

### Backend Validation:

The backend should:
1. Extract `trustId` from query parameters
2. Get user from session/cookie
3. **Verify user has access to that trust** (check memberships)
4. Return `403 Forbidden` if user doesn't have access
5. Filter all data by trustId

```python
# Example backend validation (pseudocode)
@app.get("/api/dashboard/trust")
def get_trust_data(trustId: str, session: Session):
    # Get user from session
    user = session.user
    
    # Verify user has access to this trust
    user_trusts = db.query(UserTrust).filter(
        UserTrust.user_id == user.id,
        UserTrust.trust_id == trustId,
        UserTrust.status == "ACTIVE"
    ).first()
    
    if not user_trusts:
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Access denied"}}
    
    # Fetch data for this trust
    specialties = db.query(Specialty).filter(
        Specialty.trust_id == trustId
    ).all()
    
    return {"success": True, "data": {"specialties": specialties}}
```

---

## 📝 AuthContext API Reference

### Available Properties

```typescript
const {
  // Auth state
  isAuthenticated: boolean,
  user: object,
  loading: boolean,
  
  // Trust management
  memberships: Array<{
    trust_id: string,
    trust_name: string,
    role: string,
    status: string
  }>,
  selectedTrustId: string | null,
  selectedTrust: object | null,
  needsTrustSelection: boolean,
  
  // Functions
  selectTrust: (trustId: string) => boolean,
  login: () => Promise<void>,
  logout: () => Promise<void>
} = useAuth();
```

### Example Usage

```jsx
import { useAuth } from '../context/AuthContext';

export default function MyComponent() {
  const { 
    selectedTrustId,
    selectedTrust,
    memberships,
    selectTrust 
  } = useAuth();

  // Check if trust is selected
  if (!selectedTrustId) {
    return <div>No trust selected</div>;
  }

  // Get current trust name
  console.log('Current trust:', selectedTrust.trust_name);

  // Switch to different trust
  const handleSwitchTrust = (newTrustId) => {
    const success = selectTrust(newTrustId);
    if (success) {
      // Trust switched successfully
      // Your data will automatically refresh
    }
  };

  return <div>...</div>;
}
```

---

## 🧪 Testing Checklist

### Test with Single Trust User:
- [ ] Login works
- [ ] Trust is auto-selected
- [ ] Goes directly to dashboard (no trust selector)
- [ ] Dashboard shows correct trust data
- [ ] TrustSwitcher doesn't show (only one trust)

### Test with Multi-Trust User:
- [ ] Login works
- [ ] Redirected to trust selector
- [ ] Can select a trust
- [ ] Dashboard shows correct trust data
- [ ] TrustSwitcher shows in header
- [ ] Can switch between trusts
- [ ] Data refreshes when switching
- [ ] Selected trust persists on page refresh

### Test Edge Cases:
- [ ] User with no trusts (should show error)
- [ ] User tries to access invalid trustId (backend returns 403)
- [ ] Logout clears trust selection
- [ ] Re-login remembers last selected trust

---

## 🎨 Styling the TrustSwitcher

The TrustSwitcher component is already styled with Tailwind, but you can customize it:

```jsx
// Override styles
<TrustSwitcher className="my-custom-class" />

// Or create a wrapper
<div className="border-r border-gray-200 pr-3 mr-3">
  <TrustSwitcher />
</div>
```

---

## 🔍 Debugging

### Check if trust is selected:
```javascript
const { selectedTrustId, selectedTrust } = useAuth();
console.log('Selected Trust ID:', selectedTrustId);
console.log('Selected Trust:', selectedTrust);
```

### Check localStorage:
```javascript
console.log('Stored Trust ID:', localStorage.getItem('selected_trust_id'));
console.log('Stored Memberships:', localStorage.getItem('user_memberships'));
```

### Clear trust selection:
```javascript
localStorage.removeItem('selected_trust_id');
localStorage.removeItem('user_memberships');
// Then refresh page
```

---

## 📦 Files Added/Modified

### New Files:
- `/src/pages/TrustSelector.jsx` - Trust selection page
- `/src/components/common/TrustSwitcher.jsx` - Trust switcher dropdown
- `MULTI_TRUST_IMPLEMENTATION_GUIDE.md` - This file

### Modified Files:
- `/src/context/AuthContext.jsx` - Added trust management
- `/src/components/auth/ProtectedRoute.jsx` - Added trust selection check
- `/src/App.jsx` - Added `/trust-selector` route

---

## 🚀 Summary

You now have full multi-trust support! Here's what happens:

1. **User logs in** → `memberships` array stored
2. **Single trust?** → Auto-select → Dashboard
3. **Multiple trusts?** → Trust Selector → Dashboard
4. **Use `selectedTrustId` in all API calls**
5. **Backend validates user has access**
6. **User can switch trusts anytime** via TrustSwitcher

All you need to do is:
1. ✅ Add TrustSwitcher to your dashboard header
2. ✅ Include `selectedTrustId` in your API calls
3. ✅ Update backend to accept and validate `trustId` parameter

Questions? Check the examples above or refer to the created components! 🎉

