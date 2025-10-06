# Admin Dashboard - Quick Reference

## File Structure
```
frontend/src/components/admin/
├── AdminDashboard.jsx      # Main layout with sidebar & routing
├── DashboardHome.jsx        # Dashboard overview page
├── CourseManagement.jsx     # Course management (placeholder)
├── TeacherManagement.jsx    # Teacher management (placeholder)
├── RoomManagement.jsx       # Room management (placeholder)
├── StudentManagement.jsx    # Student management (placeholder)
├── TimetableView.jsx        # Timetable viewer (placeholder)
└── TimetableEdit.jsx        # Timetable editor (placeholder)
```

## How to Access
1. Login with admin credentials
2. Navigate to `/admin` or click "Admin View" in navigation
3. Use sidebar to navigate between admin pages

## Navigation Routes
- Home: `/admin`
- Courses: `/admin/courses`
- Teachers: `/admin/teachers`
- Rooms: `/admin/rooms`
- Students: `/admin/students`
- View Timetables: `/admin/timetable-view`
- Edit Timetable: `/admin/timetable-edit`
- Settings: `/admin/settings`

## How It Works

### 1. Protected Access
```javascript
// In App.js
<Route path="/admin/*" element={
  <ProtectedRoute allowedRoles={['admin']}>
    <AdminDashboard />
  </ProtectedRoute>
} />
```
- Only users with `admin` role can access
- Redirects non-admin users to access denied page

### 2. Nested Routing
```javascript
// In AdminDashboard.jsx
<Routes>
  <Route path="/" element={<DashboardHome />} />
  <Route path="/courses" element={<CourseManagement />} />
  // ... more routes
</Routes>
```
- Parent route: `/admin/*`
- Child routes: `/`, `/courses`, `/teachers`, etc.

### 3. Responsive Sidebar
```javascript
const [sidebarOpen, setSidebarOpen] = useState(true);
const [isMobile, setIsMobile] = useState(false);

// Auto-detect screen size
useEffect(() => {
  const handleResize = () => {
    const mobile = window.innerWidth < 1024;
    setIsMobile(mobile);
    setSidebarOpen(!mobile); // Auto-hide on mobile
  };
  window.addEventListener('resize', handleResize);
}, []);
```

## Customization Guide

### Change Sidebar Color
```javascript
// In AdminDashboard.jsx, line ~100
<aside style={{
  backgroundColor: '#2c3e50', // Change this
  // ...
}}>
```

### Change Active Link Color
```javascript
// In AdminDashboard.jsx, line ~145
backgroundColor: isActive(item.path, item.exact) 
  ? '#1976D2'  // Change this
  : 'transparent',
```

### Add New Menu Item
```javascript
// In AdminDashboard.jsx, menuItems array
const menuItems = [
  // ...existing items
  { 
    path: '/admin/new-page', 
    icon: '🆕', 
    label: 'New Feature' 
  }
];

// Add corresponding route
<Route path="/new-page" element={<NewPageComponent />} />
```

### Change Breakpoint
```javascript
// In AdminDashboard.jsx, handleResize function
const mobile = window.innerWidth < 1024; // Change 1024 to your breakpoint
```

## Component Props

### AdminDashboard
- No props required
- Uses `useAuth()` for user data
- Uses `useLocation()` for active link detection

### Menu Item Object
```javascript
{
  path: string,      // Route path (e.g., '/admin/courses')
  icon: string,      // Emoji or icon (e.g., '📚')
  label: string,     // Display text (e.g., 'Manage Courses')
  exact: boolean     // Optional: Exact path matching
}
```

## State Variables

| Variable | Type | Purpose |
|----------|------|---------|
| `sidebarOpen` | boolean | Controls sidebar visibility |
| `isMobile` | boolean | Tracks if device is mobile |
| `currentUser` | object | Current logged-in user |
| `userRole` | string | User's role ('admin') |
| `location` | object | Current route location |

## Key Functions

### toggleSidebar()
```javascript
const toggleSidebar = () => {
  setSidebarOpen(!sidebarOpen);
};
```
Toggles sidebar open/closed state.

### isActive(path, exact)
```javascript
const isActive = (path, exact = false) => {
  if (exact) {
    return location.pathname === path;
  }
  return location.pathname.startsWith(path) && location.pathname !== '/admin';
};
```
Determines if a menu item is currently active.

### handleLogout()
```javascript
const handleLogout = async () => {
  try {
    await logout();
    navigate('/login');
  } catch (err) {
    console.error('Logout failed:', err);
  }
};
```
Logs out user and redirects to login.

### getUserInitials()
```javascript
const getUserInitials = () => {
  // Returns first letters of name or email
  // Used for avatar display
};
```

## Styling Cheat Sheet

### Colors Used
```css
Sidebar:           #2c3e50 (Dark blue-gray)
Sidebar Header:    #1a252f (Darker blue-gray)
Active Link:       #1976D2 (Blue)
Active Border:     #64B5F6 (Light blue)
Content BG:        #f5f7fa (Light gray)
White BG:          #ffffff
Logout Button:     #d32f2f (Red)
Hover Red:         #b71c1c (Dark red)
Warning BG:        #FFF3E0 (Light orange)
Warning Border:    #FF9800 (Orange)
```

### Common Transitions
```css
sidebar:       0.3s ease-in-out
hover effects: 0.3s ease
buttons:       all 0.3s ease
```

## Browser Support
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

## Performance Tips
1. React.lazy used for code splitting
2. Hover effects use CSS transitions (hardware accelerated)
3. Sidebar uses transform for smooth animations
4. Event listeners cleaned up in useEffect

## Troubleshooting

### Sidebar not showing
- Check `sidebarOpen` state
- Verify sidebar left position CSS
- Check z-index values

### Routes not working
- Ensure parent route has `/*` suffix
- Check Route component nesting
- Verify path matches exactly

### Mobile overlay not working
- Check `isMobile` state
- Verify overlay z-index
- Ensure click handler is attached

### Active link not highlighting
- Check `isActive()` function logic
- Verify `location.pathname` value
- Ensure exact match when needed

## Dependencies
- react: ^18.x
- react-router-dom: ^6.x
- AuthContext (custom)

---
**Last Updated:** 2025-10-06
