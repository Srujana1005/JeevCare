
package com.jeevcare.jeevcare.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.entity.Patient;
import com.jeevcare.jeevcare.entity.Admission;
import com.jeevcare.jeevcare.repository.PatientRepository;
import com.jeevcare.jeevcare.repository.AdmissionRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final AdmissionRepository admissionRepository;

    public PatientService(
            PatientRepository patientRepository,
            AdmissionRepository admissionRepository) {

        this.patientRepository = patientRepository;
        this.admissionRepository = admissionRepository;
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Patient not found with id: " + id));
    }

    public Patient getPatientByPatientCode(String patientCode) {
        return patientRepository.findByPatientCode(patientCode.trim())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Patient not found with Patient ID: " + patientCode));
    }

    @Transactional
    public Patient addPatient(Patient patient) {

        patient.setPatientCode(null);

        Patient savedPatient = patientRepository.saveAndFlush(patient);

        String patientCode = String.format(
                "JC-P-%06d",
                savedPatient.getId()
        );

        savedPatient.setPatientCode(patientCode);

        return patientRepository.save(savedPatient);
    }

    public Patient updatePatient(Long id, Patient updatedPatient) {
        Patient existingPatient = getPatientById(id);

        existingPatient.setName(updatedPatient.getName());
        existingPatient.setAge(updatedPatient.getAge());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setWard(updatedPatient.getWard());
        existingPatient.setDepartment(updatedPatient.getDepartment());
        existingPatient.setDoctor(updatedPatient.getDoctor());
        existingPatient.setAdmissionDate(updatedPatient.getAdmissionDate());
        existingPatient.setStatus(updatedPatient.getStatus());

        return patientRepository.save(existingPatient);
    }

    public void deletePatient(Long id) {
        Patient patient = getPatientById(id);
        patientRepository.delete(patient);
    }

    @Transactional
    public Patient dischargePatient(Long id) {

        Patient patient = getPatientById(id);

        if ("DISCHARGED".equalsIgnoreCase(patient.getStatus())) {
            throw new RuntimeException("Patient is already discharged.");
        }

        Admission activeAdmission = admissionRepository
                .findFirstByPatientIdAndStatusOrderByAdmissionDateDesc(
                        id, "ADMITTED")
                .orElseThrow(() ->
                        new RuntimeException("No active admission found for patient."));

        activeAdmission.setStatus("DISCHARGED");
        activeAdmission.setDischargeDate(LocalDate.now());

        admissionRepository.save(activeAdmission);

        patient.setStatus("DISCHARGED");

        return patientRepository.save(patient);
    }
}
