
package com.jeevcare.jeevcare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jeevcare.jeevcare.entity.Doctor;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByDoctorCode(String doctorCode);

    List<Doctor> findByDepartmentIdOrderByNameAsc(Long departmentId);

    List<Doctor> findByDepartmentIdAndStatusOrderByNameAsc(
        Long departmentId,
        String status
    );

    List<Doctor> findAllByOrderByNameAsc();

    boolean existsByDoctorCode(String doctorCode);
}
