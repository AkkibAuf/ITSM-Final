# Notification System Test


1. **HR User** (hr@company.com) creates a ticket
2. **Ticket Assignment**: Assigned to "Network Team"
3. **Notification Creation**: 
   - `assignedTeam: "Network Team"`
   - `assignedTo: "Network Admin"` (or selected technician)

4. **Notification Filtering**:
   - **HR Team** (`hr` role): ❌ No notification (not in Network Team)
   - **Network Admin** (`networkadmin` role): ✅ Gets notification
   - **Network Employee** (`networkemp` role): ✅ Gets notification
   - **IT Admin** (`itadmin` role): ❌ No notification (not in Network Team)
   - **Admin** (`admin` role): ✅ Gets notification (admin override)

5. **Email Notifications**:
   - Sent to: networkadmin@company.com, networkemp@company.com
   - NOT sent to: hr@company.com, itadmin@company.com

## Code Flow:

```typescript
// 1. Ticket Creation (NewTicketPage.tsx)
addNotification({
  assignedTeam: formData.assignedGroup, // "Network Team"
  // ... other fields
});

// 2. Dashboard Filtering (UserDashboard.tsx)
const teamNotifications = notifications.filter(notification => {
  const allowedRoles = teamRoleMap[notification.assignedTeam] || [];
  return allowedRoles.includes(user.role) || user.role === 'admin';
});

// 3. Email Sending (NewTicketPage.tsx)
const teamMembers = getTeamMembers(formData.assignedGroup); // Network Team members only
```

## Result:
✅ **Only Network Team members receive notifications**
❌ **HR Team members do NOT receive notifications**
