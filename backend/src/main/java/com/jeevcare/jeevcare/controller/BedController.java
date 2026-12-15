
package com.jeevcare.jeevcare.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.jeevcare.jeevcare.dto.BedBulkRequest;
import com.jeevcare.jeevcare.dto.BedRequest;
import com.jeevcare.jeevcare.dto.BedResponse;
import com.jeevcare.jeevcare.dto.BedStatusRequest;
import com.jeevcare.jeevcare.service.BedService;

@RestController
@RequestMapping("/api/beds")
@CrossOrigin(origins = "http://localhost:5173")
public class BedController {

    private final BedService bedService;

    public BedController(BedService bedService) {
        this.bedService = bedService;
    }

    @GetMapping
    public List<BedResponse> getAllBeds() {
        return bedService.getAllBeds();
    }

    @GetMapping("/ward/{wardId}")
    public List<BedResponse> getBedsByWard(
            @PathVariable Long wardId) {
        return bedService.getBedsByWard(wardId);
    }

    @GetMapping("/ward/{wardId}/available")
    public List<BedResponse> getAvailableBeds(
            @PathVariable Long wardId) {
        return bedService.getAvailableBeds(wardId);
    }

    @PostMapping
    public BedResponse createBed(
            @RequestBody BedRequest request) {
        return bedService.createBed(request);
    }

    // Bulk bed creation endpoint.
    @PostMapping("/bulk")
    public List<BedResponse> createBeds(
            @RequestBody BedBulkRequest request) {
        return bedService.createBeds(request);
    }

    @PutMapping("/{bedId}/status")
    public BedResponse updateBedStatus(
            @PathVariable Long bedId,
            @RequestBody BedStatusRequest request) {
        return bedService.updateBedStatus(
                bedId, request.getStatus());
    }

    @DeleteMapping("/{bedId}")
    public String deleteBed(@PathVariable Long bedId) {
        bedService.deleteBed(bedId);
        return "Bed deleted successfully";
    }
}
