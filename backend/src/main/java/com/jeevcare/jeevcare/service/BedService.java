
package com.jeevcare.jeevcare.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.dto.BedRequest;
import com.jeevcare.jeevcare.dto.BedResponse;
import com.jeevcare.jeevcare.entity.Bed;
import com.jeevcare.jeevcare.entity.BedStatus;
import com.jeevcare.jeevcare.entity.Ward;
import com.jeevcare.jeevcare.repository.BedRepository;
import com.jeevcare.jeevcare.repository.WardRepository;

@Service
@Transactional
public class BedService {

    private final BedRepository bedRepository;
    private final WardRepository wardRepository;

    public BedService(
            BedRepository bedRepository,
            WardRepository wardRepository) {
        this.bedRepository = bedRepository;
        this.wardRepository = wardRepository;
    }

    @Transactional(readOnly = true)
    public List<BedResponse> getAllBeds() {
        return bedRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BedResponse> getBedsByWard(Long wardId) {
        findActiveWard(wardId);

        return bedRepository.findByWardIdAndStatusOrderByRoomNumberAscBedNumberAsc(
                wardId, BedStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BedResponse> getAvailableBeds(Long wardId) {
        findActiveWard(wardId);

        return bedRepository.findByWardIdAndStatusOrderByBedNumberAsc(
                        wardId, BedStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public BedResponse createBed(BedRequest request) {

        if (request == null || request.getWardId() == null) {
            throw new IllegalArgumentException("Ward ID is required");
        }

        if (request.getRoomNumber() == null ||
                request.getRoomNumber().isBlank()) {
            throw new IllegalArgumentException("Room number is required");
        }

        if (request.getBedNumber() == null ||
                request.getBedNumber().isBlank()) {
            throw new IllegalArgumentException("Bed number is required");
        }

        Ward ward = findActiveWard(request.getWardId());

        String roomNumber = request.getRoomNumber().trim();
        String bedNumber = request.getBedNumber().trim();

        if (bedRepository
                .existsByWardIdAndRoomNumberIgnoreCaseAndBedNumberIgnoreCase(
                        ward.getId(), roomNumber, bedNumber)) {
            throw new IllegalArgumentException(
                    "Bed number already exists in this room"
            );
        }

        long registeredBeds = bedRepository.countByWardId(ward.getId());

        if (registeredBeds >= ward.getTotalCapacity()) {
            throw new IllegalArgumentException(
                    "Ward has reached its configured bed capacity"
            );
        }

        Bed bed = new Bed();
        bed.setWard(ward);
        bed.setRoomNumber(roomNumber);
        bed.setBedNumber(bedNumber);
        bed.setStatus(BedStatus.AVAILABLE);

        Bed savedBed = bedRepository.saveAndFlush(bed);

        savedBed.setBedCode(
                String.format("JC-B-%06d", savedBed.getId())
        );

        savedBed = bedRepository.save(savedBed);

        return mapToResponse(savedBed);
    }

    public BedResponse updateBedStatus(Long bedId, BedStatus newStatus) {

        if (newStatus == null) {
            throw new IllegalArgumentException("Bed status is required");
        }

        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bed not found with ID: " + bedId
                ));

        if (bed.getStatus() == BedStatus.OCCUPIED &&
                newStatus != BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "An occupied bed cannot be manually released. Discharge the patient first."
            );
        }

        if (newStatus == BedStatus.OCCUPIED &&
                bed.getStatus() != BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "Beds can only become occupied through the admission workflow."
            );
        }

        bed.setStatus(newStatus);

        return mapToResponse(bedRepository.save(bed));
    }

    public void deleteBed(Long bedId) {

        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bed not found with ID: " + bedId
                ));

        if (bed.getStatus() == BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "Cannot delete an occupied bed"
            );
        }

        bedRepository.delete(bed);
    }

    private Ward findActiveWard(Long wardId) {

        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Ward not found with ID: " + wardId
                ));

        if (!"ACTIVE".equalsIgnoreCase(ward.getStatus())) {
            throw new IllegalArgumentException(
                    "Cannot manage beds in an inactive ward"
            );
        }

        return ward;
    }

    private BedResponse mapToResponse(Bed bed) {

        BedResponse response = new BedResponse();

        response.setId(bed.getId());
        response.setBedCode(bed.getBedCode());
        response.setRoomNumber(bed.getRoomNumber());
        response.setBedNumber(bed.getBedNumber());
        response.setWardId(bed.getWard().getId());
        response.setWardCode(bed.getWard().getWardCode());
        response.setWardName(bed.getWard().getWardName());
        response.setWardType(bed.getWard().getWardType());
        response.setStatus(bed.getStatus());
        response.setCreatedAt(bed.getCreatedAt());

        return response;
    }
}
