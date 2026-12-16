from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Doctor, Patient, PatientDoctorMapping

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "name", "email"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "name", "email", "password"]
        read_only_fields = ["id"]

    def validate_email(self, value):
        return value.strip().lower()

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["name"] = user.name
        return token

    def validate(self, attrs):
        attrs[self.username_field] = attrs[self.username_field].strip().lower()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "date_of_birth",
            "gender",
            "address",
            "medical_history",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_date_of_birth(self, value):
        if value and value > timezone.localdate():
            raise serializers.ValidationError("Date of birth cannot be in the future.")
        return value


class DoctorSerializer(serializers.ModelSerializer):
    years_experience = serializers.IntegerField(min_value=0, max_value=80)

    class Meta:
        model = Doctor
        fields = [
            "id",
            "name",
            "specialization",
            "email",
            "phone",
            "years_experience",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class PatientDoctorMappingSerializer(serializers.ModelSerializer):
    doctor_details = DoctorSerializer(source="doctor", read_only=True)
    patient_name = serializers.CharField(source="patient.name", read_only=True)
    patient = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all(), write_only=True
    )
    doctor = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.all(), write_only=True
    )

    class Meta:
        model = PatientDoctorMapping
        fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_details",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_patient(self, patient):
        request = self.context["request"]
        if patient.user_id != request.user.id:
            raise serializers.ValidationError("You can only assign doctors to your patients.")
        return patient

    def validate(self, attrs):
        patient = attrs.get("patient", getattr(self.instance, "patient", None))
        doctor = attrs.get("doctor", getattr(self.instance, "doctor", None))
        if patient and doctor and PatientDoctorMapping.objects.filter(
            patient=patient, doctor=doctor
        ).exclude(pk=getattr(self.instance, "pk", None)).exists():
            raise serializers.ValidationError(
                {"doctor": "This doctor is already assigned to this patient."}
            )
        return attrs
