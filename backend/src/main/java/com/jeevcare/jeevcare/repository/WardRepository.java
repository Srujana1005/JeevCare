
package com.jeevcare.jeevcare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jeevcare.jeevcare.entity.Ward;

public interface WardRepository extends JpaRepository<Ward, Long> {

    Optional<Ward> findByWardCode(String wardCode);

    Optional<Ward> findByWardNumber(String wardNumber);

    boolean existsByWardNumberIgnoreCase(String wardNumber);

    List<Ward> findAllByOrderByWardNumberAsc();

    List<Ward> findByStatusOrderByWardNumberAsc(String status);

    List<Ward> findByDepartmentIdOrderByWardNumberAsc(Long departmentId);

    List<Ward> findByDepartmentIdAndStatusOrderByWardNumberAsc(
        Long departmentId,
        String status
    );
}
