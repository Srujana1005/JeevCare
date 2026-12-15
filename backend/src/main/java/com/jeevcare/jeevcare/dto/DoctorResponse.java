package com.jeevcare.jeevcare.dto;

import java.time.LocalDateTime;

public class DoctorResponse {

    private Long id;
    private String doctorCode;
    private String name;
    private String specialization;
    private Long departmentId;
    private String departmentName;
    private String departmentCode;
    private String status;
    private LocalDateTime createdAt;

    public DoctorResponse(
            Long id,
            String doctorCode,
            String name,
            String specialization,
            Long departmentId,
            String departmentName,
            String departmentCode,
            String status,
            LocalDateTime createdAt) {

        this.id = id;
        this.doctorCode = doctorCode;
        this.name = name;
        this.specialization = specialization;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.departmentCode = departmentCode;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getDoctorCode() { return doctorCode; }
    public String getName() { return name; }
    public String getSpecialization() { return specialization; }
    public Long getDepartmentId() { return departmentId; }
    public String getDepartmentName() { return departmentName; }
    public String getDepartmentCode() { return departmentCode; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}