
package com.jeevcare.jeevcare.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.dto.BedBulkRequest;
import com.jeevcare.jeevcare.dto.BedRequest;
import com.jeevcare.jeevcare.dto.BedResponse;
import com.jeevcare.jeevcare.entity.Bed;
import com.jeevcare.jeevcare.entity.BedStatus;
import com.jeevcare.jeevcare.entity.HospitalSettings;
import com.jeevcare.jeevcare.entity.Ward;
import com.jeevcare.jeevcare.repository.BedRepository;
import com.jeevcare.jeevcare.repository.HospitalSettingsRepository;
import com.jeevcare.jeevcare.repository.WardRepository;

@Service
@Transactional
public class BedService {

    private final BedRepository bedRepository;
    private final WardRepository wardRepository;
    private final NotificationService notificationService;
    private final HospitalSettingsRepository settingsRepository;

    public BedService(
            BedRepository bedRepository,
            WardRepository wardRepository,
            NotificationService notificationService,
            HospitalSettingsRepository settingsRepository) {

        this.bedRepository = bedRepository;
        this.wardRepository = wardRepository;
        this.notificationService = notificationService;
        this.settingsRepository = settingsRepository;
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

        return bedRepository
                .findByWardIdOrderByRoomNumberAscBedNumberAsc(wardId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BedResponse> getAvailableBeds(Long wardId) {
        findActiveWard(wardId);

        return bedRepository
                .findByWardIdAndStatusOrderByRoomNumberAscBedNumberAsc(
                        wardId, BedStatus.AVAILABLE)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public BedResponse createBed(BedRequest request) {

        if (request == null || request.getWardId() == null) {
            throw new IllegalArgumentException("Ward ID is required");
        }

        if (request.getRoomNumber() == null
                || request.getRoomNumber().isBlank()) {
            throw new IllegalArgumentException("Room number is required");
        }

        if (request.getBedNumber() == null
                || request.getBedNumber().isBlank()) {
            throw new IllegalArgumentException("Bed number is required");
        }

        Ward ward = findActiveWard(request.getWardId());

        String roomNumber = request.getRoomNumber().trim();
        String bedNumber = request.getBedNumber().trim();

        if (bedRepository
                .existsByWardIdAndRoomNumberIgnoreCaseAndBedNumberIgnoreCase(
                        ward.getId(), roomNumber, bedNumber)) {
            throw new IllegalArgumentException(
                    "Bed number already exists in this room");
        }

        Bed bed = new Bed();
        bed.setWard(ward);
        bed.setRoomNumber(roomNumber);
        bed.setBedNumber(bedNumber);
        bed.setStatus(BedStatus.AVAILABLE);

        return saveBedWithCode(bed);
    }

    public List<BedResponse> createBeds(BedBulkRequest request) {

        if (request == null || request.getWardId() == null) {
            throw new IllegalArgumentException("Ward ID is required");
        }

        if (request.getRoomNumber() == null
                || request.getRoomNumber().isBlank()) {
            throw new IllegalArgumentException("Room number is required");
        }

        if (request.getBedCount() == null || request.getBedCount() <= 0) {
            throw new IllegalArgumentException(
                    "Bed count must be greater than zero");
        }

        Ward ward = findActiveWard(request.getWardId());

        String roomNumber = request.getRoomNumber().trim();
        int bedCount = request.getBedCount();

        List<Bed> existingBeds =
                bedRepository.findByWardIdAndRoomNumberIgnoreCaseOrderByBedNumberAsc(
                        ward.getId(), roomNumber);

        Set<String> existingNumbers = new HashSet<>();

        for (Bed existingBed : existingBeds) {
            existingNumbers.add(existingBed.getBedNumber().toLowerCase());
        }

        List<Bed> newBeds = new ArrayList<>();
        int number = 1;

        while (newBeds.size() < bedCount) {

            String bedNumber = String.valueOf(number);

            if (!existingNumbers.contains(bedNumber.toLowerCase())) {
                Bed bed = new Bed();
                bed.setWard(ward);
                bed.setRoomNumber(roomNumber);
                bed.setBedNumber(bedNumber);
                bed.setStatus(BedStatus.AVAILABLE);

                newBeds.add(bed);
                existingNumbers.add(bedNumber.toLowerCase());
            }

            number++;
        }

        List<Bed> savedBeds = bedRepository.saveAllAndFlush(newBeds);

        for (Bed bed : savedBeds) {
            bed.setBedCode(String.format("JC-B-%06d", bed.getId()));
        }

        savedBeds = bedRepository.saveAll(savedBeds);

        return savedBeds.stream()
                .map(this::mapToResponse)
                .toList();
    }

    public BedResponse updateBedStatus(Long bedId, BedStatus newStatus) {

        if (newStatus == null) {
            throw new IllegalArgumentException("Bed status is required");
        }

        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bed not found with ID: " + bedId));

        BedStatus previousStatus = bed.getStatus();

        if (previousStatus == BedStatus.OCCUPIED
                && newStatus != BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "An occupied bed cannot be manually released. "
                    + "Discharge the patient first.");
        }

        if (newStatus == BedStatus.OCCUPIED
                && previousStatus != BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "Beds can only become occupied through the admission workflow.");
        }

        if (previousStatus == newStatus) {
            return mapToResponse(bed);
        }

        bed.setStatus(newStatus);
        Bed savedBed = bedRepository.save(bed);

        HospitalSettings settings = settingsRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(HospitalSettings::new);

        if (settings.isNotifyBedUpdates()) {
            notificationService.createNotification(
                    "BED_UPDATE",
                    "Bed status updated",
                    "Bed " + savedBed.getBedCode()
                            + " in " + savedBed.getWard().getWardName()
                            + " changed from " + previousStatus
                            + " to " + newStatus + ".",
                    "BED",
                    savedBed.getId()
            );
        }

        return mapToResponse(savedBed);
    }

    public void deleteBed(Long bedId) {

        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Bed not found with ID: " + bedId));

        if (bed.getStatus() == BedStatus.OCCUPIED) {
            throw new IllegalArgumentException(
                    "Cannot delete an occupied bed");
        }

        bedRepository.delete(bed);
    }

    private BedResponse saveBedWithCode(Bed bed) {

        Bed savedBed = bedRepository.saveAndFlush(bed);

        savedBed.setBedCode(
                String.format("JC-B-%06d", savedBed.getId()));

        return mapToResponse(bedRepository.save(savedBed));
    }

    private Ward findActiveWard(Long wardId) {

        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Ward not found with ID: " + wardId));

        if (!"ACTIVE".equalsIgnoreCase(ward.getStatus())) {
            throw new IllegalArgumentException(
                    "Cannot manage beds in an inactive ward");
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
