
package com.jeevcare.jeevcare.repository;

import com.jeevcare.jeevcare.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WardRepository extends JpaRepository<Ward, Long> {

    boolean existsByWardNumberIgnoreCase(String wardNumber);

    List<Ward> findAllByOrderByWardNumberAsc();

    List<Ward> findByDepartmentIdAndStatusOrderByWardNumberAsc(
            Long departmentId, String status);

    List<Ward> findByDepartmentIdOrderByWardNumberAsc(Long departmentId);

    List<Ward> findByStatusOrderByWardNumberAsc(String status);

    Optional<Ward> findByWardCode(String wardCode);

    Optional<Ward> findByWardNumber(String wardNumber);
}
