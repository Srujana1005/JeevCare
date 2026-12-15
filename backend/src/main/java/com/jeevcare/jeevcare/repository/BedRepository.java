
package com.jeevcare.jeevcare.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jeevcare.jeevcare.entity.Bed;
import com.jeevcare.jeevcare.entity.BedStatus;

public interface BedRepository extends JpaRepository<Bed, Long> {

    Optional<Bed> findByBedCode(String bedCode);

    List<Bed> findByWardIdOrderByRoomNumberAscBedNumberAsc(Long wardId);

    List<Bed> findByWardIdAndRoomNumberIgnoreCaseOrderByBedNumberAsc(
            Long wardId, String roomNumber);

    List<Bed> findByWardIdAndStatusOrderByRoomNumberAscBedNumberAsc(
            Long wardId, BedStatus status);

    List<Bed> findByWardIdAndStatusOrderByBedNumberAsc(
            Long wardId, BedStatus status);

    boolean existsByWardIdAndRoomNumberIgnoreCaseAndBedNumberIgnoreCase(
            Long wardId, String roomNumber, String bedNumber);

    long countByWardId(Long wardId);

    long countByWardIdAndStatus(Long wardId, BedStatus status);
}
