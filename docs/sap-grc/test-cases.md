# SAP GRC test cases

The same tests are in [sap-grc-test-cases.xlsx](sap-grc-test-cases.xlsx), where you can record results. Expected results follow standard SAP GRC, so ask your SAP team to check them against your setup. Use a test system only.

## Main flows

### End to end

**E2E-01. New joiner, from request to first login** (High priority)

1. Request a new account with 2 roles that do not clash.
2. Run the risk analysis and submit.
3. Approve at every stage.
4. Wait for the account to be created.
5. Log in to the target system as the new user.

- Expected: The request closes as approved. The user exists in the target system with exactly the 2 roles, and can log in. The audit log shows every step.
- Do it as: Requester, approvers, new user
- Ask first: How many approval stages are there, and is the account created automatically?

**E2E-02. Job change, with a risk that needs a control** (High priority)

1. Request a change for an existing user: add a role that clashes with one they keep.
2. Run the risk analysis.
3. Assign a mitigating control.
4. Approve at every stage.
5. Check the user in the target system.

- Expected: The clash is found before approval. After the control is assigned and the request is approved, the new role is added. The control shows against the user.
- Do it as: Requester, approvers
- Ask first: Must a risk be mitigated before approval?

**E2E-03. Emergency access, from request to review** (High priority)

1. Request a firefighter ID.
2. The owner approves.
3. Log on with the ID and give a reason.
4. Change a test user's last name in SU01, then log off.
5. Wait for the log job.
6. The controller reviews and closes.

- Expected: The session, reason and change are in the log. The controller receives the review and can close it.
- Do it as: Firefighter, owner, controller
- Ask first: When does the log job run?

**E2E-04. Access review that removes a role** (High priority)

1. The administrator creates a user access review.
2. The reviewer opens it and marks one role Remove and the rest Approve.
3. Submit.
4. Check the user in the target system.

- Expected: Only the role marked Remove is taken away. All the others stay.
- Do it as: Administrator, reviewer
- Ask first: Are roles removed automatically, or does someone do it by hand?

### New account

**NA-01. Create a new account with one role** (High priority)

1. Create a request of type New Account for another user.
2. Fill in the user details and add one role.
3. Submit.

- Expected: A request number appears. The request reaches the correct first approver.
- Do it as: Requester

**NA-02. Required fields left empty** (Medium priority)

1. Start a new account request.
2. Leave the last name and other required fields empty.
3. Submit.

- Expected: The request is not submitted, and a message says which fields are missing.
- Do it as: Requester
- Ask first: Which fields are required?

**NA-03. User ID that already exists** (High priority)

1. Request a new account using the ID of an existing user.
2. Submit, and approve it if it goes through.

- Expected: A clear message appears. The existing user is not overwritten.
- Do it as: Requester

**NA-04. Approve one role and reject another** (High priority)

1. Submit a request with 2 roles.
2. The approver approves one, rejects the other and submits.

- Expected: The account is created with only the approved role. The audit log shows both decisions.
- Do it as: Approver

**NA-05. Reject the whole request** (High priority)

1. Submit a new account request.
2. The approver rejects it with a comment.

- Expected: No account is created. The requester can see the rejection and the comment.
- Do it as: Approver
- Ask first: Is a comment required to reject?

**NA-06. Account valid only between set dates** (Medium priority)

1. Request an account with a start date and an end date.
2. Approve it.
3. Check the dates in the target system.

- Expected: The dates in the target system match the request. Login fails outside those dates.
- Do it as: Requester, approver

### Change account

**CA-01. Add a role to an existing user** (High priority)

1. Create a request of type Change Account.
2. Add one role and submit.
3. Approve it.
4. Check the user in the target system.

- Expected: The new role is added. The roles the user already had do not change.
- Do it as: Requester, approver

**CA-02. Remove a role** (High priority)

1. Open Existing Assignments in a change request.
2. Mark one role to be removed and submit.
3. Approve it.

- Expected: Only that role is removed.
- Do it as: Requester, approver

**CA-03. Add one role and remove another together** (High priority)

1. In one request, add role A and remove role B.
2. Run the risk analysis.
3. Approve it.

- Expected: Both changes happen. The risk analysis looks at the roles as they will be after the change.
- Do it as: Requester, approver

**CA-04. Change user details only** (Medium priority)

1. Request a change to the last name or cost centre, with no role change.
2. Approve it.
3. Check SU01 in the target system.

- Expected: The detail changes. Roles stay the same.
- Do it as: Requester, approver
- Ask first: Which user details may be changed by request?

**CA-05. Extend a role that is about to end** (Medium priority)

1. Pick a role with a near end date.
2. Request a later end date and approve it.

- Expected: The role has the new end date and is not added twice.
- Do it as: Requester, approver

**CA-06. Lock and unlock an account** (Medium priority)

1. Request to lock a test user and approve it.
2. Try to log in as that user.
3. Request to unlock and approve it.
4. Log in again.

- Expected: Login fails while locked and works after the unlock.
- Do it as: Requester, approver, test user
- Ask first: Are lock, unlock and delete requests switched on?

### Risk and mitigation

**RM-01. Clash inside one request** (High priority)

1. Request 2 roles that clash.
2. Run the risk analysis.

- Expected: The risk is listed with its ID, its level and the 2 actions that clash.
- Do it as: Requester
- Ask first: Which 2 test roles clash in your rule set?

**RM-02. Clash with a role the user already has** (High priority)

1. Pick a user who has role A.
2. Request role B, which clashes with A.
3. Run the risk analysis.

- Expected: The risk is found, although only one of the roles is in the request.
- Do it as: Requester

**RM-03. No clash** (High priority)

1. Request roles that do not clash.
2. Run the risk analysis.

- Expected: No risks are listed, and the request can go ahead.
- Do it as: Requester

**RM-04. Approve without mitigating** (High priority)

1. Open a request with an open risk.
2. Try to approve without assigning a control.

- Expected: Approval is stopped, if your setup requires mitigation. If it does not, the open risk stays visible in the log.
- Do it as: Approver
- Ask first: Must a risk be mitigated before approval?

**RM-05. Assign a mitigating control** (High priority)

1. Select the risk and choose Mitigate Risk.
2. Pick a control and check the monitor and dates.
3. Save, then run the risk analysis again.

- Expected: The risk shows as mitigated by that control, for those dates.
- Do it as: Approver
- Ask first: Does assigning a control need its own approval?

**RM-06. Remove the clash instead** (Medium priority)

1. Open a request with a clash.
2. Reject one of the 2 roles.
3. Run the risk analysis again.

- Expected: The risk disappears, and the other role can be approved.
- Do it as: Approver

### Approval

**AP-01. Approver cannot approve their own request** (High priority)

1. Log in as an approver and request access for yourself.
2. Try to approve it.

- Expected: You cannot approve it, or it goes to someone else.
- Do it as: Approver
- Ask first: What should happen to an approver's own request?

**AP-02. Forward a request** (Medium priority)

1. Open a pending request.
2. Forward it to another approver.

- Expected: It leaves your inbox and appears in theirs. The audit log shows who forwarded it.
- Do it as: Approver
- Ask first: Is forwarding switched on?

**AP-03. Approver is on leave** (Medium priority)

1. Set up a delegate for an approver, with dates.
2. Submit a request that goes to that approver.
3. The delegate approves it.

- Expected: The delegate can act within the dates, and not outside them. The log shows who really approved.
- Do it as: Approver, delegate

**AP-04. User without approval rights** (High priority)

1. Log in as a user who is not an approver.
2. Try to open and approve a pending request.

- Expected: The user cannot approve it.
- Do it as: User with no rights

### ApproveNow

**AN-01. The request looks the same in both apps** (High priority)

1. Open one request in SAP GRC and in ApproveNow.
2. Compare the user, roles, risks and dates.

- Expected: Every detail matches.
- Do it as: Approver

**AN-02. Request is already open in SAP GRC** (High priority)

1. Open a request in SAP GRC and leave it open.
2. Open the same request in ApproveNow.

- Expected: ApproveNow shows it as view only and says who has it open. There is no Approve button.
- Do it as: 2 approvers
- Ask first: Does the details API return the lock and the user name?

**AN-03. Opened in SAP GRC after ApproveNow** (High priority)

1. Open the request in ApproveNow.
2. Open the same request in SAP GRC.
3. Tap Approve in ApproveNow.

- Expected: The approval is stopped with a clear message. Nothing is saved.
- Do it as: 2 approvers

**AN-04. Already decided somewhere else** (High priority)

1. Open the request in ApproveNow.
2. Approve it in SAP GRC and close it.
3. Tap Approve in ApproveNow.

- Expected: A message says it is already decided. It is not approved twice, and the inbox refreshes.
- Do it as: 2 approvers

**AN-05. Approve from ApproveNow** (High priority)

1. Approve a free request in ApproveNow.
2. Check its status and audit log in SAP GRC.

- Expected: SAP GRC shows it as approved, under your name and not a technical user.
- Do it as: Approver
- Ask first: Which user name does the API save?

**AN-06. Connection drops while approving** (Medium priority)

1. Open a request on the phone.
2. Turn off the network and tap Approve.
3. Turn the network on and try again.

- Expected: A clear error appears. After the retry, the request is approved only once.
- Do it as: Approver

### Firefighter

**FF-01. Request a firefighter ID** (High priority)

1. Request superuser access to a firefighter ID, with dates.
2. The owner approves.
3. Open the launchpad.

- Expected: The ID appears in the launchpad, with the approved dates.
- Do it as: Firefighter, owner
- Ask first: Is the setup ID-based or role-based, and centralized or decentralized?

**FF-02. Log on without a reason** (High priority)

1. Open the launchpad and choose Logon.
2. Leave the reason code empty.

- Expected: The session does not start until a reason is given.
- Do it as: Firefighter

**FF-03. ID already in use** (Medium priority)

1. Person A starts a session with the ID.
2. Person B tries to use the same ID.

- Expected: Person B cannot start a session.
- Do it as: 2 firefighters

**FF-04. Expired assignment** (High priority)

1. Use an assignment whose end date has passed.
2. Open the launchpad and try to log on.

- Expected: The ID cannot be used.
- Do it as: Firefighter

**FF-05. Direct login with the firefighter ID** (High priority)

1. Try to log in to the target system directly with the firefighter ID, without the launchpad.

- Expected: The login is blocked.
- Do it as: Firefighter
- Ask first: Is the user exit that blocks direct login in place?

**FF-06. The change is in the log** (High priority)

1. In a session, change a test user's last name in SU01.
2. Log off and wait for the log job.
3. Open the Consolidated Log Report.

- Expected: The log shows the session, SU01, the time, and the old and new name.
- Do it as: Firefighter, controller
- Ask first: Which logs are switched on?

**FF-07. Controller asks for more information** (Medium priority)

1. The controller opens the review and asks a question.
2. The firefighter answers.
3. The controller closes the review.

- Expected: The question and the answer are saved with the review, and it closes.
- Do it as: Controller, firefighter
- Ask first: Is the controller told by workflow, email or neither?

**FF-08. Firefighter as their own controller** (High priority)

1. Try to make the same person firefighter and controller for one ID.

- Expected: The system does not allow it.
- Do it as: Administrator

### User access review

**UR-01. Create the review** (High priority)

1. Create a review for a small group of test users.
2. Check who receives it.

- Expected: Each reviewer gets only their own users, with all of their current roles.
- Do it as: Administrator
- Ask first: Is the reviewer the manager or the role owner?

**UR-02. Approve all roles** (Medium priority)

1. Mark every role Approve and submit.
2. Check the user in the target system.

- Expected: Nothing changes for the user, and the review closes.
- Do it as: Reviewer

**UR-03. Submit with some roles not marked** (High priority)

1. Mark some roles and leave others blank.
2. Submit.

- Expected: The system does what your team has agreed, and no role is removed by accident.
- Do it as: Reviewer
- Ask first: What should happen to roles that are not marked?

**UR-04. User who is not yours** (Medium priority)

1. Choose Reject User for a person who does not report to you.
2. The administrator creates a new request for the right reviewer.

- Expected: The user leaves your review and reaches the right reviewer. Their roles do not change.
- Do it as: Reviewer, administrator

**UR-05. Reviewer cannot review themselves** (High priority)

1. Include a reviewer's own user in the review.
2. Check who receives it.

- Expected: Someone else reviews that user.
- Do it as: Administrator
- Ask first: Who should review the reviewers?

## ApproveNow edge cases

### Two places at once

**EC-01. Approve in both apps at the same moment** (High priority)

1. Two approvers open the same request, one in SAP GRC and one in ApproveNow.
2. Both press Approve together.
3. Repeat 10 times.

- Expected: One decision is saved each time. The other person gets a clear message. The audit log never shows two approvals for one stage.
- Do it as: 2 approvers

**EC-02. Approve in one app, reject in the other** (High priority)

1. Open the request in both apps.
2. Approve in one and reject in the other at the same moment.

- Expected: Only the first decision counts. The status is the same in both apps.
- Do it as: 2 approvers

**EC-03. SAP GRC screen closed without logging off** (High priority)

1. Open a request in SAP GRC.
2. Close the browser without logging off.
3. Open the request in ApproveNow and note how long it stays view only.

- Expected: The lock ends by itself after the agreed time. ApproveNow then allows a decision.
- Do it as: Approver
- Ask first: How long does SAP keep a lock after the browser closes?

**EC-04. Same person, two devices** (Medium priority)

1. Open one request on a phone and a tablet with the same login.
2. Approve on one, then on the other.

- Expected: The second device says the request is already decided.
- Do it as: Approver

**EC-05. Approve tapped twice quickly** (High priority)

1. Tap Approve several times as fast as you can.

- Expected: One approval is sent. The button cannot be pressed again while it is saving.
- Do it as: Approver

### Old data

**EC-06. Request changed while it is open on the phone** (High priority)

1. Open a request in ApproveNow.
2. Change its roles in SAP GRC.
3. Tap Approve in ApproveNow.

- Expected: The old version is not approved. The app asks the approver to look at the changes.
- Do it as: Approver, administrator
- Ask first: Can the API tell that a request has changed?

**EC-07. Request cancelled while it is open** (High priority)

1. Open a request in ApproveNow.
2. Cancel it in SAP GRC.
3. Tap Approve.

- Expected: A message says it is cancelled, and it leaves the inbox.
- Do it as: Approver, administrator

**EC-08. Risk appears after the request was opened** (Medium priority)

1. Open a request with no risk in ApproveNow.
2. Give the user a clashing role another way.
3. Approve the request.

- Expected: The new clash is found before approval, or the team has agreed that it is not checked again.
- Do it as: Approver, administrator
- Ask first: Is the risk analysis run again at each stage?

**EC-09. App left open overnight** (Medium priority)

1. Leave the inbox open for several hours.
2. Decide some requests in SAP GRC.
3. Go back to the app.

- Expected: The inbox refreshes before the approver can act on old items.
- Do it as: Approver

### Large volume

**EC-10. 500 pending requests** (High priority)

1. Use an approver with 500 pending requests.
2. Open the inbox, scroll to the end, search and filter.
3. Time each action.

- Expected: Each action finishes within the agreed time. No request is missing or shown twice, and the total matches SAP GRC.
- Do it as: Approver with a large inbox
- Ask first: What load time is acceptable, and what is the largest real inbox?

**EC-11. Request with 50 roles and 20 risks** (High priority)

1. Open the request in ApproveNow.
2. Scroll through every role and risk.
3. Reject one role and approve the rest.

- Expected: Everything loads and can be read. The right role is rejected.
- Do it as: Approver
- Ask first: What is the largest real request?

**EC-12. Many approvers at the busiest time** (High priority)

1. Run a load test on the API with the expected number of approvers at once.
2. Mix opening lists, opening details and approving.

- Expected: Response times stay within the agreed limit. No decision is lost or saved twice, and SAP GRC does not slow down for others.
- Do it as: Performance tester
- Ask first: How many people approve at the busiest time?

**EC-13. Clearing many requests in a row** (Medium priority)

1. Approve 50 requests one after another.
2. Compare the results with SAP GRC.

- Expected: All 50 are correct in SAP GRC. If some fail, the app says which ones.
- Do it as: Approver

**EC-14. Very large access review** (Medium priority)

1. Create a review with several hundred users for one reviewer.
2. Mark some, save, leave, come back and finish.

- Expected: Work already marked is kept. The review can be submitted.
- Do it as: Reviewer
- Ask first: How many users does your largest reviewer have?

### Login and network

**EC-15. Login ends in the middle of an approval** (High priority)

1. Open a request and wait until the login expires.
2. Tap Approve.

- Expected: The app asks for login again and returns to the same request. Nothing is approved without a valid login.
- Do it as: Approver
- Ask first: When does a login expire?

**EC-16. The answer from SAP is lost** (High priority)

1. Tap Approve and cut the network just after sending.
2. Turn it back on.

- Expected: The app checks the real status before it lets the approver try again. The request is not approved twice.
- Do it as: Approver

**EC-17. SAP GRC is down** (High priority)

1. Stop the connection to SAP GRC in the test system.
2. Open the inbox and approve something.

- Expected: A clear message appears. Requests from Concur and ServiceNow still work.
- Do it as: Approver

**EC-18. SAP GRC answers very slowly** (Medium priority)

1. Delay the answers from SAP GRC.
2. Open details and approve.

- Expected: The app shows that it is waiting, and stops after the agreed time with a clear message.
- Do it as: Approver
- Ask first: After how many seconds should it give up?

### People and routing

**EC-19. Forward to someone who has left** (High priority)

1. Forward a request to a user whose account is locked or ended.

- Expected: The app does not allow it, or the request goes to the agreed backup person.
- Do it as: Approver
- Ask first: Who is the backup approver?

**EC-20. Delegation ends while a request is open** (Medium priority)

1. A delegate opens a request.
2. The delegation ends.
3. The delegate taps Approve.

- Expected: The approval is refused, and the request returns to the original approver.
- Do it as: Approver, delegate

**EC-21. No approver found** (High priority)

1. Request a role that has no owner.

- Expected: The request goes to the agreed backup and does not get stuck.
- Do it as: Requester
- Ask first: What happens when a role has no owner?

**EC-22. One person is the approver at two stages** (Medium priority)

1. Submit a request where the manager is also the role owner.

- Expected: It follows the agreed rule, and the log shows each stage clearly.
- Do it as: Approver
- Ask first: Should one person approve twice, or is the second stage skipped?

**EC-23. Two requests for the same user at once** (High priority)

1. Submit two change requests for one user.
2. Approve both at nearly the same time.

- Expected: Both changes end up correct, or the second request is stopped with a clear message.
- Do it as: 2 requesters, approver

### Unusual content

**EC-24. Long names and other alphabets** (Medium priority)

1. Use a very long role name, a name in Tamil, and names such as O'Brien.
2. Add a long comment with line breaks.

- Expected: Everything is readable in the app and is saved correctly in SAP GRC.
- Do it as: Requester, approver
- Ask first: Is there a limit on comment length?

**EC-25. Missing details** (Medium priority)

1. Open a request with no manager, cost centre or role description.

- Expected: The screen still opens and shows that the detail is missing.
- Do it as: Approver

**EC-26. Different time zones** (Medium priority)

1. Submit a request in one time zone.
2. Open it on a phone set to another.

- Expected: Due dates and times are correct, and match SAP GRC.
- Do it as: Approver

### Security

**EC-27. Open a request that is not yours** (High priority)

1. Copy the link or number of another approver's request.
2. Try to open and approve it with your login, in the app and by calling the API.

- Expected: Both are refused by the server, not only hidden on the screen.
- Do it as: Approver, developer

**EC-28. Approve while view only** (High priority)

1. Open a request that is locked in SAP GRC, so the button is hidden.
2. Call the approve API directly.

- Expected: The server refuses it. Hiding the button is not the only protection.
- Do it as: Developer

**EC-29. Lost or shared phone** (High priority)

1. Log out, then press Back.
2. Log in as another person on the same phone.

- Expected: None of the first person's requests can be seen.
- Do it as: 2 approvers

### Old data

**EC-30. Old notification** (Medium priority)

1. Leave a notification unopened.
2. Decide the request in SAP GRC.
3. Tap the notification.

- Expected: The app shows the decision and does not offer Approve.
- Do it as: Approver
- Ask first: Does the app send notifications?

## Collect these first

| What you need | Used for |
| --- | --- |
| Requester login | New account, change account |
| First approver login | All approvals |
| Second approver login | Forward, delegate and the ApproveNow lock tests |
| Login with no approval rights | AP-04 |
| User ID that does not exist yet | E2E-01, NA-01 |
| Existing test user you may change | Change account, FF-06 |
| Role A | Clashes with role B |
| Role B | Clashes with role A |
| Role C | Clashes with nothing |
| Mitigating control for the A and B clash | E2E-02, RM-05 |
| Firefighter ID | Firefighter |
| Firefighter login | Firefighter |
| Second firefighter login | FF-03 |
| Firefighter ID owner login | E2E-03, FF-01 |
| Controller login, not the firefighter | E2E-03, FF-06, FF-07 |
| Reason code for the test system | Firefighter |
| Access review administrator login | User access review |
| Reviewer login | User access review |
| Small group of users to review | User access review |
| Approver with a large inbox | EC-10 |
| Request with 50 roles and 20 risks | EC-11 |
| User whose account is locked or ended | EC-19 |
