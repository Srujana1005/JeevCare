
package com.jeevcare.jeevcare.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jeevcare.jeevcare.dto.AdmissionRequest;
import com.jeevcare.jeevcare.dto.AdmissionResponse;
import com.jeevcare.jeevcare.service.AdmissionService;
import com.jeevcare.jeevcare.dto.DashboardSummaryResponse;
@RestController
@RequestMapping("/api/admissions")
@CrossOrigin(origins = "http://localhost:5173")
public class AdmissionController {

    private final AdmissionService admissionService;

    public AdmissionController(AdmissionService admissionService) {
        this.admissionService = admissionService;
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<AdmissionResponse>> getPatientAdmissionHistory(
            @PathVariable Long patientId) {

        return ResponseEntity.ok(
                admissionService.getPatientAdmissionHistory(patientId));
    }
    @GetMapping("/dashboard-summary")
    public ResponseEntity<DashboardSummaryResponse> getDashboardSummary() {

        return ResponseEntity.ok(
                admissionService.getDashboardSummary()
        );
    }
    @PostMapping("/readmit/{patientCode}")
    public ResponseEntity<AdmissionResponse> readmitPatient(
            @PathVariable String patientCode,
            @RequestBody AdmissionRequest request) {

        AdmissionResponse admission =
                admissionService.createAdmission(patientCode, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(admission);
    }
}
