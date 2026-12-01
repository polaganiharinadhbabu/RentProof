import time
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
from starlette.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_full_workflow():
    timestamp = int(time.time())
    print("\n==========================================")
    print("RUNNING COMPREHENSIVE RENTPROOF TEST SUITE")
    print("==========================================\n")

    created_user_ids = []
    created_prop_ids = []
    created_req_ids = []
    created_maint_ids = []

    try:
        # 1. PROFILE TESTS
        print("[1] Testing Registration & Profile Information...")
        owner_a_email = f"owner_a_{timestamp}@example.com"
        tenant_a_email = f"tenant_a_{timestamp}@example.com"
        tenant_b_email = f"tenant_b_{timestamp}@example.com"
        owner_b_email = f"owner_b_{timestamp}@example.com"
        provider_a_email = f"provider_a_{timestamp}@example.com"

        # Register Owner A
        res = client.post("/auth/register", json={
            "name": "Alice Landlord",
            "email": owner_a_email,
            "password": "Password123!",
            "role": "owner"
        })
        assert res.status_code == 200, f"Register Owner A failed: {res.text}"
        owner_a_id = res.json()["user_id"]
        created_user_ids.append(owner_a_id)

        # Register Tenant A
        res = client.post("/auth/register", json={
            "name": "Bob Tenant",
            "email": tenant_a_email,
            "password": "Password123!",
            "role": "tenant"
        })
        assert res.status_code == 200, f"Register Tenant A failed: {res.text}"
        tenant_a_id = res.json()["user_id"]
        created_user_ids.append(tenant_a_id)

        # Register Tenant B
        res = client.post("/auth/register", json={
            "name": "Charlie Tenant",
            "email": tenant_b_email,
            "password": "Password123!",
            "role": "tenant"
        })
        assert res.status_code == 200, f"Register Tenant B failed: {res.text}"
        tenant_b_id = res.json()["user_id"]
        created_user_ids.append(tenant_b_id)

        # Register Owner B
        res = client.post("/auth/register", json={
            "name": "David Owner",
            "email": owner_b_email,
            "password": "Password123!",
            "role": "owner"
        })
        assert res.status_code == 200, f"Register Owner B failed: {res.text}"
        owner_b_id = res.json()["user_id"]
        created_user_ids.append(owner_b_id)

        # Register Provider A
        res = client.post("/auth/register", json={
            "name": "Pete Plumber",
            "email": provider_a_email,
            "password": "Password123!",
            "role": "provider"
        })
        assert res.status_code == 200, f"Register Provider A failed: {res.text}"
        provider_a_id = res.json()["user_id"]
        created_user_ids.append(provider_a_id)

        # Prevent Public Admin Registration
        res = client.post("/auth/register", json={
            "name": "Hacker Admin",
            "email": f"admin_{timestamp}@example.com",
            "password": "Password123!",
            "role": "admin"
        })
        assert res.status_code == 403, "Public admin registration must be blocked with 403"
        print("  [PASS] Public admin registration successfully blocked with 403 Forbidden")

        # Login and verify Owner A profile
        res = client.post("/auth/login", json={"email": owner_a_email, "password": "Password123!"})
        assert res.status_code == 200
        owner_a_token = res.json()["access_token"]
        owner_a_headers = {"Authorization": f"Bearer {owner_a_token}"}

        res = client.get("/users/me", headers=owner_a_headers)
        assert res.status_code == 200
        profile_data = res.json()
        assert profile_data["name"] == "Alice Landlord", f"Expected 'Alice Landlord', got {profile_data['name']}"
        assert profile_data["email"] == owner_a_email
        assert profile_data["role"] == "owner"
        print(f"  [PASS] Owner A Profile verified: {profile_data['name']} ({profile_data['email']})")

        # Login and verify Tenant A profile
        res = client.post("/auth/login", json={"email": tenant_a_email, "password": "Password123!"})
        assert res.status_code == 200
        tenant_a_token = res.json()["access_token"]
        tenant_a_headers = {"Authorization": f"Bearer {tenant_a_token}"}

        res = client.get("/users/me", headers=tenant_a_headers)
        assert res.status_code == 200
        profile_data = res.json()
        assert profile_data["name"] == "Bob Tenant"
        assert profile_data["email"] == tenant_a_email
        print(f"  [PASS] Tenant A Profile verified: {profile_data['name']} ({profile_data['email']})")

        # Login Tenant B, Owner B, Provider A
        res = client.post("/auth/login", json={"email": tenant_b_email, "password": "Password123!"})
        tenant_b_token = res.json()["access_token"]
        tenant_b_headers = {"Authorization": f"Bearer {tenant_b_token}"}

        res = client.post("/auth/login", json={"email": owner_b_email, "password": "Password123!"})
        owner_b_token = res.json()["access_token"]
        owner_b_headers = {"Authorization": f"Bearer {owner_b_token}"}

        res = client.post("/auth/login", json={"email": provider_a_email, "password": "Password123!"})
        provider_a_token = res.json()["access_token"]
        provider_a_headers = {"Authorization": f"Bearer {provider_a_token}"}

        # 2. PROPERTY CREATION & OWNERSHIP
        print("\n[2] Testing Property Creation & Ownership...")
        res = client.post("/properties/", json={
            "title": "Seaside Luxury Apartment",
            "location": "Marine Drive, Mumbai",
            "property_type": "Apartment",
            "rent": 45000,
            "bedrooms": 2,
            "bathrooms": 2,
            "available_from": "2026-11-01",
            "description": "Stunning sea view modern flat."
        }, headers=owner_a_headers)
        assert res.status_code == 201, f"Create Property failed: {res.text}"
        property_1_id = res.json()["id"]
        created_prop_ids.append(property_1_id)
        assert res.json()["owner_id"] == owner_a_id, "Backend must assign owner_id to logged in user"
        print(f"  [PASS] Property #{property_1_id} created by Owner A (owner_id={owner_a_id})")

        # Owner A creates Property 2 for rejection test
        res = client.post("/properties/", json={
            "title": "Suburban Garden Villa",
            "location": "Whitefield, Bangalore",
            "property_type": "Villa",
            "rent": 60000,
            "bedrooms": 3,
            "bathrooms": 3,
            "available_from": "2026-12-01",
            "description": "Peaceful villa with private garden."
        }, headers=owner_a_headers)
        assert res.status_code == 201
        property_2_id = res.json()["id"]
        created_prop_ids.append(property_2_id)

        # Verify Owner A sees their properties
        res = client.get("/properties/my-properties", headers=owner_a_headers)
        assert res.status_code == 200
        my_props = res.json()
        prop_ids = [p["id"] for p in my_props]
        assert property_1_id in prop_ids and property_2_id in prop_ids
        print(f"  [PASS] Owner A retrieves their properties via /my-properties ({len(my_props)} properties)")

        # 3. RENTAL REQUESTS & APPROVAL WORKFLOW
        print("\n[3] Testing Rental Request Workflow & Approval...")
        # Tenant A requests Property 1
        res = client.post("/rental-requests/", json={"property_id": property_1_id}, headers=tenant_a_headers)
        assert res.status_code == 201
        request_1_id = res.json()["request_id"]
        created_req_ids.append(request_1_id)
        print(f"  [PASS] Tenant A submitted request #{request_1_id} for Property #{property_1_id}")

        # Tenant B also requests Property 1 (competing request)
        res = client.post("/rental-requests/", json={"property_id": property_1_id}, headers=tenant_b_headers)
        assert res.status_code == 201
        request_2_id = res.json()["request_id"]
        created_req_ids.append(request_2_id)
        print(f"  [PASS] Tenant B submitted competing request #{request_2_id} for Property #{property_1_id}")

        # Owner A views rental requests
        res = client.get("/rental-requests/", headers=owner_a_headers)
        assert res.status_code == 200
        owner_reqs = res.json()
        req_ids = [r["id"] for r in owner_reqs]
        assert request_1_id in req_ids and request_2_id in req_ids
        print(f"  [PASS] Owner A sees {len(owner_reqs)} requests with applicant details (Names: {[r['tenant_name'] for r in owner_reqs]})")

        # Security check: Tenant A cannot approve their own request
        res = client.put(f"/rental-requests/{request_1_id}/approve", headers=tenant_a_headers)
        assert res.status_code == 403, "Tenant must not be able to approve request"
        print("  [PASS] Security: Tenant A forbidden (403) from approving their own request")

        # Security check: Owner B cannot approve Owner A's request
        res = client.put(f"/rental-requests/{request_1_id}/approve", headers=owner_b_headers)
        assert res.status_code == 403, "Owner B must not approve Owner A's request"
        print("  [PASS] Security: Owner B forbidden (403) from approving Owner A's request")

        # Owner A approves Tenant A's request
        res = client.put(f"/rental-requests/{request_1_id}/approve", headers=owner_a_headers)
        assert res.status_code == 200, f"Approve failed: {res.text}"
        print(f"  [PASS] Owner A approved request #{request_1_id} successfully")

        # Verify Property 1 is now rented
        res = client.get(f"/properties/{property_1_id}")
        assert res.status_code == 200
        assert res.json()["status"] == "rented", f"Property status should be 'rented', got {res.json()['status']}"
        print("  [PASS] Property status transitioned to 'rented'")

        # Verify Tenant A has active rental lease
        res = client.get("/rental-requests/my-rental", headers=tenant_a_headers)
        assert res.status_code == 200
        rental_info = res.json()
        assert rental_info["has_rental"] is True
        assert rental_info["rental"]["property_id"] == property_1_id
        print(f"  [PASS] Tenant A has active lease for '{rental_info['rental']['title']}'")

        # Verify competing request from Tenant B was automatically rejected
        res = client.get("/rental-requests/", headers=tenant_b_headers)
        assert res.status_code == 200
        tenant_b_reqs = {r["id"]: r for r in res.json()}
        assert tenant_b_reqs[request_2_id]["status"] == "rejected"
        assert "already been rented" in (tenant_b_reqs[request_2_id]["rejection_reason"] or "")
        print(f"  [PASS] Competing request #{request_2_id} from Tenant B was automatically rejected with reason: '{tenant_b_reqs[request_2_id]['rejection_reason']}'")

        # 4. REJECTION WITH MANDATORY REASON WORKFLOW
        print("\n[4] Testing Rejection Workflow with Mandatory Reason...")
        # Tenant B requests Property 2
        res = client.post("/rental-requests/", json={"property_id": property_2_id}, headers=tenant_b_headers)
        assert res.status_code == 201
        request_3_id = res.json()["request_id"]
        created_req_ids.append(request_3_id)

        # Reject without reason should fail
        res = client.put(f"/rental-requests/{request_3_id}/reject", json={"reason": ""}, headers=owner_a_headers)
        assert res.status_code in [400, 422], "Empty rejection reason must be rejected"
        print("  [PASS] Mandatory rejection reason enforced: empty reason rejected with error")

        # Owner A rejects with reason
        rejection_msg = "Applicant does not meet minimum credit and income verification requirements."
        res = client.put(f"/rental-requests/{request_3_id}/reject", json={"reason": rejection_msg}, headers=owner_a_headers)
        assert res.status_code == 200
        assert res.json()["rejection_reason"] == rejection_msg
        print(f"  [PASS] Owner A rejected request #{request_3_id} with reason: '{rejection_msg}'")

        # Tenant B inspects their requests and sees the rejection reason
        res = client.get("/rental-requests/", headers=tenant_b_headers)
        assert res.status_code == 200
        tenant_b_reqs = {r["id"]: r for r in res.json()}
        assert tenant_b_reqs[request_3_id]["status"] == "rejected"
        assert tenant_b_reqs[request_3_id]["rejection_reason"] == rejection_msg
        print(f"  [PASS] Tenant B received rejection reason in their dashboard")

        # 5. NOTIFICATION WORKFLOW & PRIVACY
        print("\n[5] Testing Notifications & Privacy...")
        # Tenant A checks notifications
        res = client.get("/notifications/", headers=tenant_a_headers)
        assert res.status_code == 200
        tenant_a_notifs = res.json()
        assert len(tenant_a_notifs) > 0
        t_notif_id = tenant_a_notifs[0]["id"]
        print(f"  [PASS] Tenant A has {len(tenant_a_notifs)} persistent notifications (Latest ID: {t_notif_id})")

        # Tenant B tries to mark Tenant A's notification as read -> 403 Forbidden
        res = client.put(f"/notifications/{t_notif_id}/read", headers=tenant_b_headers)
        assert res.status_code == 403, "Tenant B must not modify Tenant A's notification"
        print("  [PASS] Security: Cross-user notification modification blocked with 403 Forbidden")

        # Tenant A marks own notification as read
        res = client.put(f"/notifications/{t_notif_id}/read", headers=tenant_a_headers)
        assert res.status_code == 200
        assert res.json()["is_read"] is True
        print(f"  [PASS] Tenant A successfully marked notification #{t_notif_id} as read")

        # 6. MAINTENANCE REQUEST WORKFLOW
        print("\n[6] Testing Maintenance Workflow...")
        # Tenant A (has active lease for Property 1) creates a maintenance request
        res = client.post("/maintenance/", data={
            "property_id": property_1_id,
            "category": "Plumbing",
            "description": "Leaking sink in master bathroom"
        }, headers=tenant_a_headers)
        assert res.status_code == 201, f"Create maintenance failed: {res.text}"
        maint_id = res.json()["maintenance_id"]
        created_maint_ids.append(maint_id)
        print(f"  [PASS] Tenant A created maintenance request #{maint_id} for Plumbing")

        # Tenant B (does NOT have active lease for Property 1) tries to create maintenance request for Property 1 -> 403
        res = client.post("/maintenance/", data={
            "property_id": property_1_id,
            "category": "Plumbing",
            "description": "Unauthorized request"
        }, headers=tenant_b_headers)
        assert res.status_code == 403, "Unauthorized tenant must not raise maintenance for property they do not rent"
        print("  [PASS] Security: Unauthorized tenant blocked (403) from raising maintenance for unrented property")

        # Provider A checks maintenance jobs
        res = client.get("/maintenance/", headers=provider_a_headers)
        assert res.status_code == 200
        prov_jobs = res.json()
        job_ids = [j["id"] for j in prov_jobs]
        assert maint_id in job_ids, f"Job {maint_id} not found in provider jobs: {prov_jobs}"
        print(f"  [PASS] Provider A sees maintenance job #{maint_id} matching specialization")

        # Provider A accepts the job
        res = client.put(f"/maintenance/{maint_id}/accept", headers=provider_a_headers)
        assert res.status_code == 200
        assert res.json()["status"] == "accepted"
        print(f"  [PASS] Provider A accepted maintenance job #{maint_id}")

        # Provider A starts the job
        res = client.put(f"/maintenance/{maint_id}/in-progress", headers=provider_a_headers)
        assert res.status_code == 200
        assert res.json()["status"] == "in_progress"
        print(f"  [PASS] Provider A set status to 'in_progress'")

        # Provider A completes the job
        res = client.put(f"/maintenance/{maint_id}/complete", headers=provider_a_headers)
        assert res.status_code == 200
        assert res.json()["status"] == "completed"
        print(f"  [PASS] Provider A completed the job")

        # Tenant A inspects maintenance status
        res = client.get(f"/maintenance/{maint_id}", headers=tenant_a_headers)
        assert res.status_code == 200
        assert res.json()["status"] == "completed"
        print(f"  [PASS] Tenant A sees job status updated to 'completed'")

        print("\n==========================================")
        print("ALL TESTS PASSED PERFECTLY (100% SUCCESS)!")
        print("==========================================\n")

    finally:
        from app.database.database import SessionLocal
        from app.models.property import Property
        from app.models.user import User
        from app.models.provider import Provider
        from app.models.rental_request import RentalRequest
        from app.models.tenant_property import TenantProperty
        from app.models.maintenance_request import MaintenanceRequest
        from app.models.notification import Notification

        clean_db = SessionLocal()
        try:
            if created_maint_ids:
                clean_db.query(MaintenanceRequest).filter(MaintenanceRequest.id.in_(created_maint_ids)).delete(synchronize_session=False)
            if created_user_ids:
                clean_db.query(Notification).filter(Notification.user_id.in_(created_user_ids)).delete(synchronize_session=False)
            if created_prop_ids:
                clean_db.query(TenantProperty).filter(TenantProperty.property_id.in_(created_prop_ids)).delete(synchronize_session=False)
            if created_req_ids:
                clean_db.query(RentalRequest).filter(RentalRequest.id.in_(created_req_ids)).delete(synchronize_session=False)
            if created_prop_ids:
                clean_db.query(Property).filter(Property.id.in_(created_prop_ids)).delete(synchronize_session=False)
            if created_user_ids:
                clean_db.query(Provider).filter(Provider.user_id.in_(created_user_ids)).delete(synchronize_session=False)
                clean_db.query(User).filter(User.id.in_(created_user_ids)).delete(synchronize_session=False)
            clean_db.commit()
            print("  [PASS] Test fixtures cleaned up successfully; real marketplace remains clean.")
        except Exception as cleanup_err:
            clean_db.rollback()
            print(f"  [WARN] Test cleanup encountered error: {cleanup_err}")
        finally:
            clean_db.close()


if __name__ == "__main__":
    test_full_workflow()
