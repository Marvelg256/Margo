# Attendance experience prototype

Static, local browser prototype using fictional Northfield Institute data. Open `index.html` or serve this directory with a static HTTP server. No installation or build is required.

The entry screen offers Student and Staff demo accounts. Account mode hides the role selector; exit the workspace to enter a different account. HOC is a student account with delegated tasks. The separate Owner walkthrough exposes all four perspectives and Reset demo. None of these screens authenticate a real person.

In the owner walkthrough, start as Lecturer, configure a simulated method and delegate to the HOC; switch to HOC to open. For the lecturer-led register, only the lecturer or administrator confirms Amara. For student-assisted verification, obtain the 60-second code from the lecturer view, enter it as Student, then review the submitted evidence as Lecturer/Administrator. The code alone never records attendance. It is entirely client-side and is not a security mechanism. The configured method cannot change once a session opens.

The Activity log retains the demo sequence. Reset demo clears this prototype's local browser state. The revised prototype uses a new storage key to avoid treating old one-click records as reviewed records.

All permissions, submissions, connection failures, and approvals are browser simulations, not security enforcement. There is no authentication, backend, presence verification, or institutional integration. Local storage retains synthetic state only. The attendance overview is fixed illustrative history (10 / 12); today's session is excluded. Session roster counts update independently. External Google fonts are optional and have system fallbacks.

HOC open/close delegation is a demonstration assumption awaiting policy review. Method selection is simulated; D-008 and the later technology-neutral direction remain unreconciled. No decision status is changed by this prototype.

The revised interface has fixed bottom navigation on small screens, a dedicated entry layout, larger touch targets, and reduced-motion support. Run `node check-experience.cjs` for revised state/interaction checks. `check.cjs` covers the original base script only and is not verification of the integrated interface. Browser visual verification is outstanding: the browser tool denied access to the local file URL.
