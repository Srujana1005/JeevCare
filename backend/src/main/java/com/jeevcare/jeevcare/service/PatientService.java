
package com.jeevcare.jeevcare.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jeevcare.jeevcare.entity.Patient;
import com.jeevcare.jeevcare.repository.PatientRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient not found with id: " + id));
    }

    public Patient addPatient(Patient patient) {
        return patientRepository.save(patient);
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

    public Patient dischargePatient(Long id) {
        Patient patient = getPatientById(id);
        patient.setStatus("DISCHARGED");
        return patientRepository.save(patient);
    }
}
