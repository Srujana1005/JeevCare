
package com.jeevcare.jeevcare.service;

import com.jeevcare.jeevcare.dto.AdmissionMapper;
import com.jeevcare.jeevcare.dto.AdmissionRequest;
import com.jeevcare.jeevcare.dto.AdmissionResponse;
import com.jeevcare.jeevcare.dto.DashboardSummaryResponse;
import com.jeevcare.jeevcare.entity.Admission;
import com.jeevcare.jeevcare.entity.Bed;
import com.jeevcare.jeevcare.entity.BedStatus;
import com.jeevcare.jeevcare.entity.HospitalSettings;
import com.jeevcare.jeevcare.entity.Patient;
import com.jeevcare.jeevcare.repository.AdmissionRepository;
import com.jeevcare.jeevcare.repository.BedRepository;
import com.jeevcare.jeevcare.repository.HospitalSettingsRepository;
import com.jeevcare.jeevcare.repository.PatientRepository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final BedRepository bedRepository;
    private final AdmissionMapper admissionMapper;
    private final NotificationService notificationService;
    private final HospitalSettingsRepository settingsRepository;

    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository,
            BedRepository bedRepository,
            AdmissionMapper admissionMapper,
            NotificationService notificationService,
            HospitalSettingsRepository settingsRepository) {

        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.bedRepository = bedRepository;
        this.admissionMapper = admissionMapper;
        this.notificationService = notificationService;
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {

    	long totalPatients = patientRepository.findAllByDeletedFalse().size();
        long currentlyAdmitted = admissionRepository.countByStatus("ADMITTED");
        long discharged = admissionRepository.countByStatus("DISCHARGED");
        long todaysAdmissions = admissionRepository.countByAdmissionDate(LocalDate.now());

        return new DashboardSummaryResponse(
                totalPatients,
                currentlyAdmitted,
                discharged,
                todaysAdmissions
        );
    }

    @Transactional(readOnly = true)
    public List<AdmissionResponse> getPatientAdmissionHistory(Long patientId) {

        return admissionRepository
                .findByPatientIdOrderByAdmissionDateDescIdDesc(patientId)
                .stream()
                .map(admissionMapper::toResponse)
                .toList();
    }

    @Transactional
    public AdmissionResponse createAdmission(
            String patientCode,
            AdmissionRequest request) {

        if (request == null || request.getBedId() == null) {
            throw new IllegalArgumentException("Please select an available bed.");
        }

        if (request.getDepartment() == null || request.getDepartment().isBlank()) {
            throw new IllegalArgumentException("Department is required.");
        }

        if (request.getDoctor() == null || request.getDoctor().isBlank()) {
            throw new IllegalArgumentException("Doctor is required.");
        }

        Patient patient = patientRepository
                .findByPatientCodeAndDeletedFalse(patientCode.trim())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Patient not found or has been deleted: " + patientCode
                        ));

        boolean alreadyAdmitted =
                admissionRepository.existsByPatientIdAndStatus(
                        patient.getId(), "ADMITTED");

        if (alreadyAdmitted) {
            throw new IllegalArgumentException(
                    "Patient already has an active admission.");
        }

        boolean isReadmission = "DISCHARGED".equalsIgnoreCase(patient.getStatus());

        Bed bed = bedRepository.findById(request.getBedId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Selected bed not found."));

        if (bed.getStatus() != BedStatus.AVAILABLE) {
            throw new IllegalArgumentException(
                    "This bed is no longer available. Please select another bed.");
        }

        if (!"ACTIVE".equalsIgnoreCase(bed.getWard().getStatus())) {
            throw new IllegalArgumentException("Selected ward is inactive.");
        }

        Admission admission = new Admission();
        admission.setPatient(patient);
        admission.setBed(bed);
        admission.setAdmissionDate(LocalDate.now());
        admission.setWard(bed.getWard().getWardName());
        admission.setDepartment(request.getDepartment().trim());
        admission.setDoctor(request.getDoctor().trim());
        admission.setStatus("ADMITTED");

        Admission saved = admissionRepository.saveAndFlush(admission);

        saved.setAdmissionCode(
                String.format("JC-A-%06d", saved.getId()));

        saved = admissionRepository.saveAndFlush(saved);

        bed.setStatus(BedStatus.OCCUPIED);
        bedRepository.save(bed);

        patient.setAdmissionDate(saved.getAdmissionDate());
        patient.setWard(saved.getWard());
        patient.setDepartment(saved.getDepartment());
        patient.setDoctor(saved.getDoctor());
        patient.setStatus("INPATIENT");

        patientRepository.saveAndFlush(patient);

        HospitalSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);

        if (isReadmission && settings.isNotifyReadmission()) {
            notificationService.createNotification(
                    "READMISSION",
                    "Patient readmitted",
                    patient.getName() + " (" + patient.getPatientCode()
                            + ") has been readmitted.",
                    "ADMISSION",
                    saved.getId()
            );
        } else if (!isReadmission && settings.isNotifyAdmission()) {
            notificationService.createNotification(
                    "ADMISSION",
                    "Patient admitted",
                    patient.getName() + " (" + patient.getPatientCode()
                            + ") has been admitted.",
                    "ADMISSION",
                    saved.getId()
            );
        }

        return admissionMapper.toResponse(saved);
    }
}
