
package com.jeevcare.jeevcare.dto;

import org.springframework.stereotype.Component;

import com.jeevcare.jeevcare.entity.Admission;
import com.jeevcare.jeevcare.entity.Bed;

@Component
public class AdmissionMapper {

    public AdmissionResponse toResponse(Admission admission) {

        Bed bed = admission.getBed();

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
                admission.getStatus(),
                bed != null ? bed.getId() : null,
                bed != null ? bed.getBedCode() : null,
                bed != null ? bed.getRoomNumber() : null,
                bed != null ? bed.getBedNumber() : null
        );
    }
}
