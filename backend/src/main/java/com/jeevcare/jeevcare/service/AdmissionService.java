
package com.jeevcare.jeevcare.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.jeevcare.jeevcare.dto.AdmissionMapper;
import com.jeevcare.jeevcare.dto.AdmissionResponse;
import com.jeevcare.jeevcare.entity.Admission;
import com.jeevcare.jeevcare.entity.Patient;
import com.jeevcare.jeevcare.repository.AdmissionRepository;
import com.jeevcare.jeevcare.repository.PatientRepository;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final AdmissionMapper admissionMapper;
    public AdmissionService(
            AdmissionRepository admissionRepository,
            PatientRepository patientRepository, AdmissionMapper admissionMapper) {
        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.admissionMapper = admissionMapper;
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
            Admission admissionDetails) {

        Patient patient = patientRepository
                .findByPatientCode(patientCode.trim())
                .orElseThrow(() -> new RuntimeException(
                        "Patient not found: " + patientCode));

        boolean alreadyAdmitted =
                admissionRepository.existsByPatientIdAndStatus(
                        patient.getId(), "ADMITTED");

        if (alreadyAdmitted) {
            throw new RuntimeException(
                    "Patient already has an active admission.");
        }

        Admission admission = new Admission();
        admission.setPatient(patient);
        admission.setAdmissionDate(LocalDate.now());
        admission.setWard(admissionDetails.getWard());
        admission.setDepartment(admissionDetails.getDepartment());
        admission.setDoctor(admissionDetails.getDoctor());
        admission.setStatus("ADMITTED");

        Admission saved = admissionRepository.saveAndFlush(admission);

        saved.setAdmissionCode(
                String.format("JC-A-%06d", saved.getId()));
        saved = admissionRepository.save(saved);

     patient.setAdmissionDate(saved.getAdmissionDate());
     patient.setWard(saved.getWard());
     patient.setDepartment(saved.getDepartment());
     patient.setDoctor(saved.getDoctor());
     patient.setStatus("ADMITTED");

     patientRepository.saveAndFlush(patient);
     return admissionMapper.toResponse(saved);
    }
}
