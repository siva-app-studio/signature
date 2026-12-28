# SAP GRC notes

These describe standard SAP GRC. Your company's setup may differ, so check anything important with the SAP team.

## The four parts of Access Control

| Part | What it does |
| --- | --- |
| Access risk analysis | Holds the rules for which powers clash, such as changing a vendor's bank details and paying that vendor |
| Access requests | New account, change account, and their approvals |
| Emergency access | Gives someone extra access for a short time and logs what they do. Also called firefighter or superuser access |
| Access review | Asks managers from time to time whether people still need their roles. Also called UAR |

## New account and change account

Both use one request form:

- **User Access:** the roles requested. For a change, Existing Assignments shows the current roles.
- **User Details:** name, company, cost centre and user group. Some of these decide who approves.
- **Risk Violations:** run the risk analysis and see clashes.
- **Audit Log:** the history of the request.

To mitigate a risk, the approver selects it, chooses **Mitigate Risk** and picks a control. A control has an ID, a monitor, an approver and a validity period. If none fits, they reject the request or take out a clashing role.

## The lock between SAP GRC and ApproveNow

**The problem.** While someone has a request open in SAP GRC, SAP holds a lock on it. An API call takes a lock too, but the lock ends when the call ends. So SAP GRC cannot see that a request is open in ApproveNow.

| Opened first in | What to do |
| --- | --- |
| SAP GRC | The details API checks the lock. ApproveNow hides Approve and shows who has the request open |
| ApproveNow | SAP GRC stays open to others. The approve API checks again before it saves, so nothing is decided twice |

Checking when the details load is not enough, because someone can open the request a minute later. The approve API must check too.

```mermaid
flowchart TD
  A[Approver taps Approve] --> B{Can the API take the GRC lock?}
  B -- No --> C[Stop: show who has it open]
  B -- Yes --> D{Is it still waiting for a decision?}
  D -- No --> E[Release the lock: already decided]
  D -- Yes --> F[Save the approval in GRC]
  F --> G[Release the lock]
  G --> H[Show Approved]
```

An example to discuss with the SAP team. The names are made up:

```
POST /grc/requests/12345/decision
{ "decision": "approve", "comment": "OK" }

200  { "status": "approved" }
409  { "reason": "locked", "lockedBy": "Priya" }
409  { "reason": "already_decided" }
```

In SAP terms: call the standard ENQUEUE function for the GRC request lock before saving. If it returns `FOREIGN_LOCK`, the user name is in `SY-MSGV1`. To only read locks, `ENQUEUE_READ` lists them. Its user name filter defaults to the current user, so clear it to see other people's locks.

**Locking in both directions.** A custom SAP service could hold the same lock while a request is open in ApproveNow. That is more work, and a lost phone leaves the lock in place until it times out. The SAP administrators must agree to it.

### Questions for the SAP team

1. When a request is open in GRC, which lock appears in SM12?
2. Does our approval service check that lock and the request status before it saves?
3. Does the details API return the name of the person who has it open?
4. Must a risk be mitigated before approval?
5. Can our API list the mitigating controls and assign one?

## Emergency access

```mermaid
flowchart TD
  A[Request emergency access] --> B{Does the owner approve?}
  B -- No --> C[Request rejected]
  B -- Yes --> D[Pick the ID and give a reason]
  D --> E[Fix the problem in a new session]
  E --> F[SAP GRC collects the logs]
  F --> G{Is the controller satisfied?}
  G -- No --> H[Firefighter answers questions]
  H --> G
  G -- Yes --> I[Review closed]
```

- **Firefighter:** does the urgent work.
- **Owner:** decides who can use the ID.
- **Controller:** checks the logs afterwards. One person cannot be firefighter and controller for the same ID.
- **ID-based setup:** you borrow a separate ID, and one person can use it at a time.
- **Role-based setup:** the extra role is added to your own account. A system uses one setup or the other.

### Test the log

1. In the GRC system, run `GRAC_EAM` with your own ID. In a decentralized setup, the launchpad opens in the target system with a different transaction.
2. Pick the firefighter ID, press Logon and give a reason.
3. In the new session, run `SU01` and open a test user.
4. Change the last name, save and log off.
5. Wait for the job `GRAC_SPM_LOG_SYNC_UPDATE`. Some setups also need `GRAC_SPM_WORKFLOW_SYNC`.
6. Open the Consolidated Log Report and look for the old and new name.

It is not confirmed that a last name change always shows in the firefighter change log. It should, because that log reads SAP's change records (`CDHDR` and `CDPOS`). The test will show it.

## Access review

The reviewer marks each role **Approve** or **Remove**, forwards it, or rejects a user who is not theirs, and then submits. Roles marked Remove are taken away.

## Plan for ApproveNow

1. **Phase 1:** clear data screens for each request and its risks, view only while a request is open in SAP GRC, and the check before saving. Save each decision with the risk that was shown and the time taken.
2. **Phase 2:** AI that explains the risk and suggests a control. A person still decides. The saved decisions show what approvers usually do.

## Sources

- [SAP Learning: locks and stateless apps](https://learning.sap.com/courses/building-transactional-apps-with-the-abap-restful-application-programming-model/understanding-concurrency-control)
- [SAP Help: how lock functions behave](https://help.sap.com/saphelp_em92/helpdata/en/cf/21eebf446011d189700000e8322d00/content.htm)
- [ENQUEUE_READ reference](https://www.se80.co.uk/sapfms/e/enqu/enqueue_read.htm)
- [GRC request messages](https://www.sapdatasheet.org/abap/msag/grac_wf_request.html)
- [Keeping a lock between calls](https://community.sap.com/t5/technology-blog-posts-by-members/pessimistic-lock-in-sap-netweaver-gateway-odata-without-using-soft-state/ba-p/13477112)
- [Access request questions, XS Control](https://xscontrol.asia/faq-on-access-requests-in-sap-grc/)
- [Mitigation controls in GRC 12.0](https://www.erpqna.com/mitigation-controls-creation-and-assignment-in-sap-grc-12-0/)
- [SAP Learning: preparing emergency access](https://learning.sap.com/courses/discovering-the-main-functionalities-of-sap-access-control/preparing-emergency-access-management_a02a6da6-e3aa-4d9f-a060-124b711e3a67)
- [SAP Learning: monitoring the session](https://learning.sap.com/courses/discovering-the-main-functionalities-of-sap-access-control/monitoring-the-emergency-access-session_ed466dd1-8d00-4989-aa3d-331e8bfbebe5)
- [Controller log review, SAP blog](https://blogs.sap.com/2019/06/26/sap-grc-access-control-10.x-firefighter-id-controller-log-report-review-workflow/)
- [Where each firefighter log comes from, NTT DATA](https://nttdata-solutions.com/us/blog/the-importance-of-firefighter-log-analysis-for-sap-grc-firefighter-controller/)
- [SAP Learning: user access review](https://learning.sap.com/courses/discovering-the-main-functionalities-of-sap-access-control/performing-user-access-review_f0a1d920-abe1-4637-9a1f-5dc9b84b37ad)
