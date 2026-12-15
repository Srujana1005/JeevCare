
package com.jeevcare.jeevcare.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jeevcare.jeevcare.dto.WardRequest;
import com.jeevcare.jeevcare.dto.WardResponse;
import com.jeevcare.jeevcare.entity.BedStatus;
import com.jeevcare.jeevcare.entity.Department;
import com.jeevcare.jeevcare.entity.Ward;
import com.jeevcare.jeevcare.repository.BedRepository;
import com.jeevcare.jeevcare.repository.DepartmentRepository;
import com.jeevcare.jeevcare.repository.WardRepository;

@Service
@Transactional
public class WardService {

    private final WardRepository wardRepository;
    private final BedRepository bedRepository;
    private final DepartmentRepository departmentRepository;

    public WardService(
            WardRepository wardRepository,
            BedRepository bedRepository,
            DepartmentRepository departmentRepository) {
        this.wardRepository = wardRepository;
        this.bedRepository = bedRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<WardResponse> getAllWards() {
        return wardRepository.findAllByOrderByWardNumberAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<WardResponse> getActiveWards() {
        return wardRepository.findByStatusOrderByWardNumberAsc("ACTIVE")
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public WardResponse getWardById(Long id) {
        return mapToResponse(findWard(id));
    }

    @Transactional(readOnly = true)
    public List<WardResponse> getWardsByDepartment(Long departmentId) {
        return wardRepository.findByDepartmentIdOrderByWardNumberAsc(departmentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public WardResponse createWard(WardRequest request) {

        validateWardRequest(request);

        String wardNumber = request.getWardNumber().trim();

        if (wardRepository.existsByWardNumberIgnoreCase(wardNumber)) {
            throw new IllegalArgumentException("Ward number already exists");
        }

        Ward ward = new Ward();

        updateWardFields(ward, request);
        ward.setStatus("ACTIVE");

        Ward savedWard = wardRepository.saveAndFlush(ward);

        savedWard.setWardCode(
                String.format("JC-W-%06d", savedWard.getId())
        );

        savedWard = wardRepository.save(savedWard);

        return mapToResponse(savedWard);
    }

    public WardResponse updateWard(Long id, WardRequest request) {

        validateWardRequest(request);

        Ward ward = findWard(id);

        String wardNumber = request.getWardNumber().trim();

        wardRepository.findByWardNumber(wardNumber)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException(
                            "Ward number already exists"
                    );
                });

        long existingBeds = bedRepository.countByWardId(id);

        if (request.getTotalCapacity() < existingBeds) {
            throw new IllegalArgumentException(
                    "Total capacity cannot be less than the number of registered beds"
            );
        }

        updateWardFields(ward, request);

        return mapToResponse(wardRepository.save(ward));
    }

    public WardResponse updateWardStatus(Long id, String status) {

        Ward ward = findWard(id);

        if (status == null ||
                (!status.equalsIgnoreCase("ACTIVE")
                && !status.equalsIgnoreCase("INACTIVE"))) {
            throw new IllegalArgumentException(
                    "Status must be ACTIVE or INACTIVE"
            );
        }

        if (status.equalsIgnoreCase("INACTIVE")) {

            long occupiedBeds = bedRepository.countByWardIdAndStatus(
                    id, BedStatus.OCCUPIED
            );

            if (occupiedBeds > 0) {
                throw new IllegalArgumentException(
                        "Cannot deactivate a ward containing occupied beds"
                );
            }
        }

        ward.setStatus(status.toUpperCase());

        return mapToResponse(wardRepository.save(ward));
    }

    private void updateWardFields(Ward ward, WardRequest request) {

        ward.setWardNumber(request.getWardNumber().trim());
        ward.setWardName(request.getWardName().trim());
        ward.setWardType(request.getWardType().trim().toUpperCase());

        ward.setFloor(
                request.getFloor() == null || request.getFloor().isBlank()
                        ? null
                        : request.getFloor().trim()
        );

        ward.setBaseDailyRate(request.getBaseDailyRate());
        ward.setTotalCapacity(request.getTotalCapacity());

        if (request.getDepartmentId() == null) {
            ward.setDepartment(null);
        } else {

            Department department = departmentRepository
                    .findById(request.getDepartmentId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Department not found"
                    ));

            if (!"ACTIVE".equalsIgnoreCase(department.getStatus())) {
                throw new IllegalArgumentException(
                        "Cannot assign an inactive department to a ward"
                );
            }

            ward.setDepartment(department);
        }
    }

    private void validateWardRequest(WardRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Ward details are required");
        }

        if (request.getWardNumber() == null ||
                request.getWardNumber().isBlank()) {
            throw new IllegalArgumentException("Ward number is required");
        }

        if (request.getWardName() == null ||
                request.getWardName().isBlank()) {
            throw new IllegalArgumentException("Ward name is required");
        }

        if (request.getWardType() == null ||
                request.getWardType().isBlank()) {
            throw new IllegalArgumentException("Ward type is required");
        }

        if (request.getTotalCapacity() == null ||
                request.getTotalCapacity() <= 0) {
            throw new IllegalArgumentException(
                    "Total capacity must be greater than zero"
            );
        }

        if (request.getBaseDailyRate() != null &&
                request.getBaseDailyRate().signum() < 0) {
            throw new IllegalArgumentException(
                    "Daily rate cannot be negative"
            );
        }
    }

    private Ward findWard(Long id) {
        return wardRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Ward not found with ID: " + id
                ));
    }

    private WardResponse mapToResponse(Ward ward) {

        WardResponse response = new WardResponse();

        response.setId(ward.getId());
        response.setWardCode(ward.getWardCode());
        response.setWardNumber(ward.getWardNumber());
        response.setWardName(ward.getWardName());
        response.setWardType(ward.getWardType());

        if (ward.getDepartment() != null) {
            response.setDepartmentId(ward.getDepartment().getId());
            response.setDepartmentName(ward.getDepartment().getName());
            response.setDepartmentCode(
                    ward.getDepartment().getDepartmentCode()
            );
        }

        response.setFloor(ward.getFloor());
        response.setBaseDailyRate(ward.getBaseDailyRate());
        response.setTotalCapacity(ward.getTotalCapacity());

        response.setOccupiedBeds(
                bedRepository.countByWardIdAndStatus(
                        ward.getId(), BedStatus.OCCUPIED
                )
        );

        response.setAvailableBeds(
                bedRepository.countByWardIdAndStatus(
                        ward.getId(), BedStatus.AVAILABLE
                )
        );

        response.setCleaningBeds(
                bedRepository.countByWardIdAndStatus(
                        ward.getId(), BedStatus.CLEANING
                )
        );

        response.setMaintenanceBeds(
                bedRepository.countByWardIdAndStatus(
                        ward.getId(), BedStatus.MAINTENANCE
                )
        );

        response.setStatus(ward.getStatus());
        response.setCreatedAt(ward.getCreatedAt());

        return response;
    }
}
