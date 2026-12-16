from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from .models import Doctor, Patient, PatientDoctorMapping, User


class HealthcareApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="owner@example.com", name="Care Owner", password="SecurePass!234"
        )
        self.other_user = User.objects.create_user(
            email="other@example.com", name="Other Owner", password="SecurePass!234"
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(self.user)}"
        )

    def test_registration_and_email_login(self):
        response = self.client.post(
            "/api/auth/register/",
            {"name": "New User", "email": "NEW@Example.com", "password": "SecurePass!234"},
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["email"], "new@example.com")
        self.assertTrue(User.objects.get(email="new@example.com").check_password("SecurePass!234"))

        response = self.client.post(
            "/api/auth/login/",
            {"email": "NEW@Example.com", "password": "SecurePass!234"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["name"], "New User")

    def test_registration_is_rate_limited(self):
        cache.clear()
        responses = [
            self.client.post(
                "/api/auth/register/",
                {
                    "name": f"New User {index}",
                    "email": f"new-{index}@example.com",
                    "password": "SecurePass!234",
                },
            )
            for index in range(6)
        ]
        self.assertTrue(
            all(
                response.status_code == status.HTTP_201_CREATED
                for response in responses[:5]
            )
        )
        self.assertEqual(
            responses[5].status_code, status.HTTP_429_TOO_MANY_REQUESTS
        )
        cache.clear()

    def test_patient_records_are_scoped_to_the_owner(self):
        response = self.client.post(
            "/api/patients/",
            {"name": "Jordan Lee", "email": "jordan@example.com", "gender": "prefer_not_to_say"},
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        patient_id = response.data["id"]
        Patient.objects.create(user=self.other_user, name="Private patient")

        self.assertEqual(self.client.get("/api/patients/").data["count"], 1)
        self.assertEqual(
            self.client.get(f"/api/patients/{patient_id}/").status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.get("/api/patients/2/").status_code, status.HTTP_404_NOT_FOUND
        )

    def test_patient_list_exposes_all_pages(self):
        Patient.objects.bulk_create(
            [Patient(user=self.user, name=f"Patient {index}") for index in range(101)]
        )

        first_page = self.client.get("/api/patients/")
        second_page = self.client.get("/api/patients/?page=2")

        self.assertEqual(first_page.data["count"], 101)
        self.assertEqual(len(first_page.data["results"]), 100)
        self.assertIsNotNone(first_page.data["next"])
        self.assertEqual(len(second_page.data["results"]), 1)
        self.assertIsNone(second_page.data["next"])

    def test_patient_date_of_birth_cannot_be_in_the_future(self):
        response = self.client.post(
            "/api/patients/",
            {"name": "Future birthday", "date_of_birth": "2999-01-01"},
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("date_of_birth", response.data)

    def test_doctors_and_patient_mappings(self):
        patient = Patient.objects.create(user=self.user, name="Sam Rivera")
        doctor = Doctor.objects.create(
            user=self.user, name="Avery Chen", specialization="Cardiology"
        )
        response = self.client.post(
            "/api/mappings/", {"patient": patient.id, "doctor": doctor.id}
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        mapping_id = response.data["id"]
        self.assertEqual(self.client.get("/api/mappings/").data["count"], 1)
        self.assertEqual(len(self.client.get(f"/api/mappings/{patient.id}/").data), 1)

        duplicate = self.client.post(
            "/api/mappings/", {"patient": patient.id, "doctor": doctor.id}
        )
        self.assertEqual(duplicate.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            self.client.delete(f"/api/mappings/{mapping_id}/").status_code,
            status.HTTP_204_NO_CONTENT,
        )

    def test_mapping_cannot_reference_another_users_patient(self):
        private_patient = Patient.objects.create(user=self.other_user, name="Private")
        doctor = Doctor.objects.create(
            user=self.user, name="Morgan Patel", specialization="Family medicine"
        )
        response = self.client.post(
            "/api/mappings/", {"patient": private_patient.id, "doctor": doctor.id}
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_doctor_with_connections_cannot_be_deleted(self):
        patient = Patient.objects.create(user=self.user, name="Connected patient")
        doctor = Doctor.objects.create(
            user=self.user, name="Taylor Bell", specialization="Neurology"
        )
        PatientDoctorMapping.objects.create(patient=patient, doctor=doctor)

        response = self.client.delete(f"/api/doctors/{doctor.id}/")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(Doctor.objects.filter(pk=doctor.id).exists())
        self.assertEqual(PatientDoctorMapping.objects.count(), 1)

    def test_doctor_directory_is_readable_but_writes_are_owner_only(self):
        doctor = Doctor.objects.create(
            user=self.user, name="Taylor Bell", specialization="Neurology"
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(self.other_user)}"
        )

        self.assertEqual(self.client.get("/api/doctors/").data["count"], 1)
        self.assertEqual(
            self.client.get(f"/api/doctors/{doctor.id}/").status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.patch(
                f"/api/doctors/{doctor.id}/", {"name": "Edited by another user"}
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.delete(f"/api/doctors/{doctor.id}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_healthcare_endpoints_require_authentication(self):
        self.client.credentials()
        for endpoint in ("/api/patients/", "/api/doctors/", "/api/mappings/"):
            with self.subTest(endpoint=endpoint):
                self.assertEqual(
                    self.client.get(endpoint).status_code, status.HTTP_401_UNAUTHORIZED
                )
