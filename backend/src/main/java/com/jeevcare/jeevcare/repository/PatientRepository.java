
package com.jeevcare.jeevcare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.jeevcare.jeevcare.entity.Patient;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    List<Patient> findAllByDeletedFalse();

    Optional<Patient> findByIdAndDeletedFalse(Long id);

    Optional<Patient> findByPatientCodeAndDeletedFalse(String patientCode);

    
    List<Patient> findAllByDeletedTrue();

    Optional<Patient> findByIdAndDeletedTrue(Long id);
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Patient p SET p.deleted = true WHERE p.id = :id AND p.deleted = false")
    int softDeleteById(@Param("id") Long id);
    
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Patient p SET p.deleted = false WHERE p.id = :id AND p.deleted = true")
    int restoreById(@Param("id") Long id);
}
