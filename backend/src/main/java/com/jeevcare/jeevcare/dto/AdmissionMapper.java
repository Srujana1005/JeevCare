package com.jeevcare.jeevcare.dto;

import org.springframework.stereotype.Component;

import com.jeevcare.jeevcare.entity.Admission;

@Component
public class AdmissionMapper {

    public AdmissionResponse toResponse(Admission admission) {

        return new AdmissionResponse(
                admission.getId(),
                admission.getAdmissionCode(),
                admission.getPatient().getPatientCode(),
                admission.getPatient().getName(),
                admission.getAdmissionDate(),
                admission.getDischargeDate(),
                admission.getWard(),
                admission.getDepartment(),
                admission.getDoctor(),
                admission.getStatus()
        );
    }
}