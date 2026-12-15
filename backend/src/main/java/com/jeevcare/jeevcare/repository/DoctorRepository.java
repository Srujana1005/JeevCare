
package com.jeevcare.jeevcare.repository;

import com.jeevcare.jeevcare.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    boolean existsByDoctorCode(String doctorCode);

    List<Doctor> findAllByOrderByNameAsc();

    List<Doctor> findByDepartmentIdAndStatusOrderByNameAsc(
            Long departmentId, String status);

    List<Doctor> findByDepartmentIdOrderByNameAsc(Long departmentId);

    Optional<Doctor> findByDoctorCode(String doctorCode);
}
