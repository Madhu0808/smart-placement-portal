// Sidebar links per role. DashboardLayout reads ONLY the logged-in role's list,
// so other roles' links never exist in the DOM.
export const NAV = {
  STUDENT: [
    { to: '/student', label: 'Find jobs', end: true },
    { to: '/student/applications', label: 'My applications' },
  ],
  RECRUITER: [{ to: '/recruiter', label: 'Dashboard', end: true }],
  ADMIN: [
    { to: '/admin', label: 'Overview', end: true },
    { to: '/admin/students', label: 'Students' },
    { to: '/admin/recruiters', label: 'Recruiters' },
    { to: '/admin/jobs', label: 'Jobs & eligibility' },
    { to: '/admin/drives', label: 'Placement drives' },
    { to: '/admin/applications', label: 'Applications' },
    { to: '/admin/broadcast', label: 'Broadcast' },
  ],
}