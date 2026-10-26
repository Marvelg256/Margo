## Attendance Threat and Abuse Model

Attendance must be designed against realistic abuse scenarios.

Potential threats include:

- QR code sharing
- photographing or replaying a QR challenge
- submitting attendance remotely
- replaying a previously valid verification request
- device impersonation
- session takeover
- duplicate submissions
- concurrent conflicting submissions
- unauthorized lecturer or administrator modification
- unauthorized attendance correction
- manipulation of client-side timestamps
- attempts to bypass session expiry
- compromised student devices
- network interruption during verification
- disputes over attendance state

The system should treat each verification method as evidence rather than absolute proof of physical presence.

For example, a QR challenge can establish that a valid client interacted with a valid session challenge, but should not automatically be treated as perfect proof that the student was physically present.

Additional signals may be introduced over time, including:

- short-lived challenges
- device/session signals
- BLE proximity
- local network context
- institution-approved contextual signals

These signals should be evaluated according to the institution's attendance policy.

### Security Principle

Attendance integrity should come from the combination of:

```text
Authentication
+
Short-lived Verification
+
Server-side Validation
+
Evidence
+
Policy
+
Auditability
+
Abuse Detection
```

rather than reliance on a single mechanism.

The architecture should also preserve the ability to introduce stronger verification methods later without replacing the attendance engine itself.
