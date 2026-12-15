
package com.jeevcare.jeevcare.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.jeevcare.jeevcare.dto.WardStatusRequest;
import com.jeevcare.jeevcare.dto.WardRequest;
import com.jeevcare.jeevcare.dto.WardResponse;
import com.jeevcare.jeevcare.service.WardService;

@RestController
@RequestMapping("/api/wards")
@CrossOrigin(origins = "http://localhost:5173")
public class WardController {

    private final WardService wardService;

    public WardController(WardService wardService) {
        this.wardService = wardService;
    }

    @GetMapping
    public ResponseEntity<List<WardResponse>> getAllWards() {
        return ResponseEntity.ok(wardService.getAllWards());
    }

    @GetMapping("/active")
    public ResponseEntity<List<WardResponse>> getActiveWards() {
        return ResponseEntity.ok(wardService.getActiveWards());
    }

    @GetMapping("/{id}")
    public ResponseEntity<WardResponse> getWardById(
            @PathVariable Long id) {
        return ResponseEntity.ok(wardService.getWardById(id));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<WardResponse>> getWardsByDepartment(
            @PathVariable Long departmentId) {
        return ResponseEntity.ok(
                wardService.getWardsByDepartment(departmentId)
        );
    }

    @PostMapping
    public ResponseEntity<WardResponse> createWard(
            @RequestBody WardRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(wardService.createWard(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WardResponse> updateWard(
            @PathVariable Long id,
            @RequestBody WardRequest request) {
        return ResponseEntity.ok(
                wardService.updateWard(id, request)
        );
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<WardResponse> updateWardStatus(
            @PathVariable Long id,
            @RequestBody WardStatusRequest request) {
        return ResponseEntity.ok(
                wardService.updateWardStatus(id, request.getStatus())
        );
    }
}
