
package com.jeevcare.jeevcare.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.entity.Department;
import com.jeevcare.jeevcare.repository.DepartmentRepository;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepository.findAllByOrderByNameAsc();
    }

    @Transactional(readOnly = true)
    public List<Department> getActiveDepartments() {
        return departmentRepository.findByStatusOrderByNameAsc("ACTIVE");
    }

    @Transactional(readOnly = true)
    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Department not found: " + id));
    }

    @Transactional
    public Department createDepartment(Department department) {

        String name = department.getName().trim();

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new RuntimeException("Department already exists: " + name);
        }

        department.setId(null);
        department.setDepartmentCode(null);
        department.setName(name);
        department.setStatus("ACTIVE");

        Department saved = departmentRepository.saveAndFlush(department);

        saved.setDepartmentCode(
                String.format("JC-D-%06d", saved.getId()));

        return departmentRepository.save(saved);
    }

    @Transactional
    public Department updateDepartment(Long id, Department updatedDepartment) {

        Department existing = getDepartmentById(id);

        String name = updatedDepartment.getName().trim();

        departmentRepository.findByNameIgnoreCase(name)
                .filter(department -> !department.getId().equals(id))
                .ifPresent(department -> {
                    throw new RuntimeException(
                            "Department name already exists: " + name);
                });

        existing.setName(name);
        existing.setDescription(updatedDepartment.getDescription());

        return departmentRepository.save(existing);
    }

    @Transactional
    public Department updateDepartmentStatus(Long id, String status) {

        if (!"ACTIVE".equals(status) && !"INACTIVE".equals(status)) {
            throw new RuntimeException(
                    "Invalid status. Use ACTIVE or INACTIVE.");
        }

        Department department = getDepartmentById(id);
        department.setStatus(status);

        return departmentRepository.save(department);
    }
}
