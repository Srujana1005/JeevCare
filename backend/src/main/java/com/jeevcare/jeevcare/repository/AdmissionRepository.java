package com.jeevcare.jeevcare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.jeevcare.jeevcare.entity.Admission;

@Repository
public interface AdmissionRepository extends JpaRepository<Admission, Long> {

	List<Admission> findByPatientIdOrderByAdmissionDateDescIdDesc(Long patientId);

    Optional<Admission> findByAdmissionCode(String admissionCode);

    boolean existsByPatientIdAndStatus(Long patientId, String status);

    Optional<Admission> findFirstByPatientIdAndStatusOrderByAdmissionDateDesc(
            Long patientId, String status);
}