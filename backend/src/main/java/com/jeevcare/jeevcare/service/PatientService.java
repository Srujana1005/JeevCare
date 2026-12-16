
package com.jeevcare.jeevcare.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.jeevcare.jeevcare.entity.Admission;
import com.jeevcare.jeevcare.entity.Bed;
import com.jeevcare.jeevcare.entity.BedStatus;
import com.jeevcare.jeevcare.entity.HospitalSettings;
import com.jeevcare.jeevcare.entity.Patient;
import com.jeevcare.jeevcare.repository.AdmissionRepository;
import com.jeevcare.jeevcare.repository.BedRepository;
import com.jeevcare.jeevcare.repository.HospitalSettingsRepository;
import com.jeevcare.jeevcare.repository.PatientRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final AdmissionRepository admissionRepository;
    private final BedRepository bedRepository;
    private final NotificationService notificationService;
    private final HospitalSettingsRepository settingsRepository;

    public PatientService(
            PatientRepository patientRepository,
            AdmissionRepository admissionRepository,
            BedRepository bedRepository,
            NotificationService notificationService,
            HospitalSettingsRepository settingsRepository) {

        this.patientRepository = patientRepository;
        this.admissionRepository = admissionRepository;
        this.bedRepository = bedRepository;
        this.notificationService = notificationService;
        this.settingsRepository = settingsRepository;
    }

    // Get all active patients
    @Transactional(readOnly = true)
    public List<Patient> getAllPatients() {
        return patientRepository.findAllByDeletedFalse();
    }

    // Get patient by ID
    @Transactional(readOnly = true)
    public Patient getPatientById(Long id) {
        return patientRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Patient not found with id: " + id
                ));
    }

    // Get patient by patient code
    @Transactional(readOnly = true)
    public Patient getPatientByPatientCode(String patientCode) {
        return patientRepository
                .findByPatientCodeAndDeletedFalse(patientCode.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Patient not found with Patient ID: " + patientCode
                ));
    }

    // Register a new patient
    @Transactional
    public Patient addPatient(Patient patient) {

        patient.setPatientCode(null);
        patient.setStatus("OUTPATIENT");
        patient.setDeleted(false);

        Patient savedPatient = patientRepository.saveAndFlush(patient);

        String patientCode = String.format(
                "JC-P-%06d",
                savedPatient.getId()
        );

        savedPatient.setPatientCode(patientCode);
        savedPatient = patientRepository.save(savedPatient);

        HospitalSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);

        if (settings.isNotifyPatientRegistration()) {
            notificationService.createNotification(
                    "PATIENT_REGISTRATION",
                    "New patient registered",
                    savedPatient.getName() + " (" +
                            savedPatient.getPatientCode() +
                            ") has been registered.",
                    "PATIENT",
                    savedPatient.getId()
            );
        }

        return savedPatient;
    }

    // Update patient
    @Transactional
    public Patient updatePatient(Long id, Patient updatedPatient) {

        Patient existingPatient = getPatientById(id);

        existingPatient.setName(updatedPatient.getName());
        existingPatient.setAge(updatedPatient.getAge());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setWard(updatedPatient.getWard());
        existingPatient.setDepartment(updatedPatient.getDepartment());
        existingPatient.setDoctor(updatedPatient.getDoctor());
        existingPatient.setAdmissionDate(updatedPatient.getAdmissionDate());

        // Preserve patient code, status and deletion state.
        return patientRepository.save(existingPatient);
    }

    // Soft delete patient

@Transactional
public void deletePatient(Long id) {

    Patient patient = getPatientById(id);
    String status = patient.getStatus();

    if ("INPATIENT".equalsIgnoreCase(status)
            || "ADMITTED".equalsIgnoreCase(status)) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This patient is currently admitted. Discharge the patient before deleting."
        );
    }

    if (!"OUTPATIENT".equalsIgnoreCase(status)
            && !"DISCHARGED".equalsIgnoreCase(status)) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Patient cannot be deleted in the current status."
        );
    }

    int updated = patientRepository.softDeleteById(id);

    if (updated == 0) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Patient not found or already deleted."
        );
    }
}

//Get all soft-deleted patients
@Transactional(readOnly = true)
public List<Patient> getDeletedPatients() {
 return patientRepository.findAllByDeletedTrue();
}

//Restore a soft-deleted patient
@Transactional
public Patient restorePatient(Long id) {

    patientRepository.findByIdAndDeletedTrue(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Deleted patient not found with id: " + id
            ));

    int updated = patientRepository.restoreById(id);

    if (updated == 0) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Patient not found or already restored."
        );
    }

    return patientRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Patient not found after restoration."
            ));
}

    // Discharge patient
    @Transactional
    public Patient dischargePatient(Long id) {

        Patient patient = getPatientById(id);

        if ("DISCHARGED".equalsIgnoreCase(patient.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Patient is already discharged."
            );
        }

        Admission activeAdmission = admissionRepository
                .findFirstByPatientIdAndStatusOrderByAdmissionDateDesc(
                        id, "ADMITTED")
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No active admission found for patient."
                ));

        // Release the bed assigned to this admission.
        Bed bed = activeAdmission.getBed();

        if (bed != null && bed.getStatus() == BedStatus.OCCUPIED) {
            bed.setStatus(BedStatus.AVAILABLE);
            bedRepository.save(bed);
        }

        // Update admission.
        activeAdmission.setStatus("DISCHARGED");
        activeAdmission.setDischargeDate(LocalDate.now());
        admissionRepository.save(activeAdmission);

        // Update patient.
        patient.setStatus("DISCHARGED");
        Patient dischargedPatient = patientRepository.save(patient);

        HospitalSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);

        if (settings.isNotifyDischarge()) {
            notificationService.createNotification(
                    "DISCHARGE",
                    "Patient discharged",
                    dischargedPatient.getName() + " (" +
                            dischargedPatient.getPatientCode() +
                            ") has been discharged.",
                    "PATIENT",
                    dischargedPatient.getId()
            );
        }

        return dischargedPatient;
    }
}
