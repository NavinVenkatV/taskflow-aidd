## GitHub Issues for TaskFlow

Here are the four GitHub issues generated for your **Must Have** User Stories. You can copy and paste these directly into your GitHub repository's issue tracker.

---

### Issue 1: US1 - Create a task
**Label:** `must-have`

**Description:**
As a user, I want to be able to add new tasks to my list so that I can keep track of my upcoming work.

**Acceptance Criteria:**
* [ ] User can open a "New Task" form or modal.
* [ ] Fields available for Title (required), Description, Priority (dropdown), and Due Date.
* [ ] Clicking "Save" persists the data to Firestore under the current user's UID.
* [ ] The form provides visual feedback (e.g., clearing the form or showing a success toast) upon submission.

---

### Issue 2: US2 - View task list with sorting and filters
**Label:** `must-have`

**Description:**
As a user, I want to see all my tasks in a clean list format so that I can oversee my current workload.

**Acceptance Criteria:**
* [ ] Display a list of tasks fetched in real-time from the Firestore "tasks" collection.
* [ ] Each task card shows the title, priority level, and due date.
* [ ] Implement a basic sort mechanism (e.g., by due date or creation time).
* [ ] Ensure the list only displays tasks belonging to the authenticated user.

---

### Issue 3: US3 - Mark a task as completed
**Label:** `must-have`

**Description:**
As a user, I want to check off tasks as I finish them to track my progress.

**Acceptance Criteria:**
* [ ] Each task in the list has a checkbox or "Complete" button.
* [ ] Clicking the action updates the `completed` boolean field in Firestore.
* [ ] Completed tasks are visually distinguished (e.g., strikethrough text or faded opacity).
* [ ] The UI updates instantly without requiring a full page refresh.

---

### Issue 4: US4 - Sign in / sign up by email
**Label:** `must-have`

**Description:**
As a user, I want to create an account and log in securely so that my tasks are saved privately.

**Acceptance Criteria:**
* [ ] Provide a functional Sign Up page using Firebase Authentication (email/password).
* [ ] Provide a Sign In page for returning users.
* [ ] Unauthenticated users are redirected to the Login page when trying to access the dashboard.
* [ ] User session is managed via `AuthContext` and persists across page reloads.