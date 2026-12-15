
package com.jeevcare.jeevcare.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.dto.DoctorRequest;
import com.jeevcare.jeevcare.dto.DoctorResponse;
import com.jeevcare.jeevcare.entity.Department;
import com.jeevcare.jeevcare.entity.Doctor;
import com.jeevcare.jeevcare.repository.DepartmentRepository;
import com.jeevcare.jeevcare.repository.DoctorRepository;

@Service
@Transactional
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;

    public DoctorService(
            DoctorRepository doctorRepository,
            DepartmentRepository departmentRepository) {
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findAllByOrderByNameAsc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctorsByDepartment(Long departmentId) {
        return doctorRepository.findByDepartmentIdOrderByNameAsc(departmentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getActiveDoctorsByDepartment(Long departmentId) {
        return doctorRepository
                .findByDepartmentIdAndStatusOrderByNameAsc(departmentId, "ACTIVE")
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DoctorResponse getDoctorById(Long id) {
        Doctor doctor = findDoctor(id);
        return convertToResponse(doctor);
    }

    public DoctorResponse createDoctor(DoctorRequest request) {

        validateRequest(request);

        Department department = findDepartment(request.getDepartmentId());

        Doctor doctor = new Doctor();
        doctor.setName(request.getName().trim());
        doctor.setSpecialization(request.getSpecialization().trim());
        doctor.setDepartment(department);
        doctor.setStatus("ACTIVE");

        Doctor savedDoctor = doctorRepository.saveAndFlush(doctor);

        savedDoctor.setDoctorCode(
                String.format("JC-DR-%06d", savedDoctor.getId()));

        return convertToResponse(doctorRepository.save(savedDoctor));
    }

    public DoctorResponse updateDoctor(Long id, DoctorRequest request) {

        validateRequest(request);

        Doctor existingDoctor = findDoctor(id);
        Department department = findDepartment(request.getDepartmentId());

        existingDoctor.setName(request.getName().trim());
        existingDoctor.setSpecialization(request.getSpecialization().trim());
        existingDoctor.setDepartment(department);

        return convertToResponse(doctorRepository.save(existingDoctor));
    }

    public DoctorResponse updateDoctorStatus(Long id, String status) {

        if (status == null ||
                (!status.equals("ACTIVE") && !status.equals("INACTIVE"))) {
            throw new RuntimeException("Invalid doctor status");
        }

        Doctor doctor = findDoctor(id);
        doctor.setStatus(status);

        return convertToResponse(doctorRepository.save(doctor));
    }

    private Doctor findDoctor(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));
    }

    private Department findDepartment(Long departmentId) {

        if (departmentId == null) {
            throw new RuntimeException("Department ID is required");
        }

        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new RuntimeException("Department not found"));
    }

    private void validateRequest(DoctorRequest request) {

        if (request == null) {
            throw new RuntimeException("Doctor details are required");
        }

        if (request.getName() == null || request.getName().isBlank()) {
            throw new RuntimeException("Doctor name is required");
        }

        if (request.getSpecialization() == null ||
                request.getSpecialization().isBlank()) {
            throw new RuntimeException("Specialization is required");
        }

        if (request.getName().trim().length() > 100) {
            throw new RuntimeException("Doctor name cannot exceed 100 characters");
        }

        if (request.getSpecialization().trim().length() > 100) {
            throw new RuntimeException("Specialization cannot exceed 100 characters");
        }
    }

    private DoctorResponse convertToResponse(Doctor doctor) {

        Department department = doctor.getDepartment();

        return new DoctorResponse(
                doctor.getId(),
                doctor.getDoctorCode(),
                doctor.getName(),
                doctor.getSpecialization(),
                department.getId(),
                department.getName(),
                department.getDepartmentCode(),
                doctor.getStatus(),
                doctor.getCreatedAt()
        );
    }
}
