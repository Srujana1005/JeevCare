package com.jeevcare.jeevcare.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jeevcare.jeevcare.dto.AdmissionResponse;
import com.jeevcare.jeevcare.service.AdmissionService;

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
                admissionService.getPatientAdmissionHistory(patientId)
        );
    }

    @PostMapping("/readmit/{patientCode}")
    public ResponseEntity<AdmissionResponse> readmitPatient(
            @PathVariable String patientCode,
            @RequestBody com.jeevcare.jeevcare.entity.Admission admissionDetails) {

        AdmissionResponse admission =
                admissionService.createAdmission(patientCode, admissionDetails);

        return ResponseEntity.status(HttpStatus.CREATED).body(admission);
    }
}