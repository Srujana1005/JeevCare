
package com.jeevcare.jeevcare.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jeevcare.jeevcare.dto.DoctorRequest;
import com.jeevcare.jeevcare.dto.DoctorResponse;
import com.jeevcare.jeevcare.dto.DoctorStatusRequest;
import com.jeevcare.jeevcare.service.DoctorService;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "http://localhost:5173")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping
    public ResponseEntity<List<DoctorResponse>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorResponse> getDoctorById(
            @PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getDoctorById(id));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<DoctorResponse>> getDoctorsByDepartment(
            @PathVariable Long departmentId) {
        return ResponseEntity.ok(
                doctorService.getDoctorsByDepartment(departmentId));
    }

    @GetMapping("/department/{departmentId}/active")
    public ResponseEntity<List<DoctorResponse>> getActiveDoctorsByDepartment(
            @PathVariable Long departmentId) {
        return ResponseEntity.ok(
                doctorService.getActiveDoctorsByDepartment(departmentId));
    }

    @PostMapping
    public ResponseEntity<DoctorResponse> createDoctor(
            @RequestBody DoctorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorService.createDoctor(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DoctorResponse> updateDoctor(
            @PathVariable Long id,
            @RequestBody DoctorRequest request) {
        return ResponseEntity.ok(
                doctorService.updateDoctor(id, request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<DoctorResponse> updateDoctorStatus(
            @PathVariable Long id,
            @RequestBody DoctorStatusRequest request) {
        return ResponseEntity.ok(
                doctorService.updateDoctorStatus(id, request.getStatus()));
    }
}
