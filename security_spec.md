# Security Specification for AI Feedback

## Data Invariants
1. A feedback entry must have a valid rating ('up' or 'down').
2. Only the user who created the feedback can read or write it (or maybe admins can read all).
3. Timestamps must be server-generated.
4. Users cannot modify feedback once submitted (immutability).

## The Dirty Dozen Payloads
1. Attempting to submit feedback with `userId` of another user.
2. Attempting to submit feedback with an invalid rating (e.g., 'meh').
3. Attempting to submit feedback without a timestamp.
4. Attempting to update existing feedback to change the rating.
5. Attempting to inject a huge string (1MB) into the `comment` field.
6. Attempting to delete someone else's feedback.
7. Attempting to list all feedback from the client without a filter.
8. Attempting to submit feedback with a future timestamp.
9. Attempting to set `isAdmin` or other phantom fields.
10. Attempting to bypass `isValidId` for the document ID.
11. Attempting to read feedback belonging to another user.
12. Attempting to submit feedback without being authenticated.

## The Test Runner
(I'll focus on the rules first as requested by the instructions)
