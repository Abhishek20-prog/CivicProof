# CivicProof Sprint Checklist: Complaint-to-Work-Order Flow

## 1. Backend Integration (Complaint -> Work-Order)
- [ ] **Workflow Trigger:** Ensure `complaints.service.ts` correctly triggers the creation of a `work-order` when a complaint status changes to `ASSIGNED` or `IN_PROGRESS`.
- [ ] **Assignment Logic:** Connect `assignments.service.ts` to `work-orders.service.ts` to ensure the correct authority/department member is notified.
- [ ] **Evidence Linking:** Verify that `evidence.service.ts` correctly attaches images/documents to both the initial complaint and the resulting work order.

## 2. Configuration & Rules (Part 16 Items)
- [ ] **Define Categories:** Finalize the list of categories in `server/src/modules/departments/` (replace placeholders).
- [ ] **SLA Configuration:** Implement SLA timers in `work-orders.service.ts` (e.g., set `dueDate` based on category priority).
- [ ] **RIE Integration:** Ensure `rie.service.ts` calculates a score upon complaint creation and updates it when the work order status changes.

## 3. Security & Access Control
- [ ] **RBAC Audit:** Check `complaints.routes.ts`, `work-orders.routes.ts`, and `authority.routes.ts`. 
  - Ensure citizens only query their own complaints.
  - Ensure only authority/department users can update work order status.

## 4. Frontend & Testing
- [ ] **Integration Test:** Write a Supertest suite that mimics:
  1. User submits complaint.
  2. Authority user assigns it.
  3. Work order status updates to `COMPLETED`.
  4. RIE score is verified.
- [ ] **Client Wiring:** Connect the dashboard to the paginated `getComplaints` API.
