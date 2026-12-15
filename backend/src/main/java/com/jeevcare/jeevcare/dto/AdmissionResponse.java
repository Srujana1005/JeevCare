package com.jeevcare.jeevcare.dto;

import java.time.LocalDate;

public class AdmissionResponse {

    private Long id;
    private String admissionCode;
    private String patientCode;
    private String patientName;
    private LocalDate admissionDate;
    private LocalDate dischargeDate;
    private String ward;
    private String department;
    private String doctor;
    private String status;

    public AdmissionResponse() {
    }

    public AdmissionResponse(
            Long id,
            String admissionCode,
            String patientCode,
            String patientName,
            LocalDate admissionDate,
            LocalDate dischargeDate,
            String ward,
            String department,
            String doctor,
            String status) {

        this.id = id;
        this.admissionCode = admissionCode;
        this.patientCode = patientCode;
        this.patientName = patientName;
        this.admissionDate = admissionDate;
        this.dischargeDate = dischargeDate;
        this.ward = ward;
        this.department = department;
        this.doctor = doctor;
        this.status = status;
    }

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getAdmissionCode() {
		return admissionCode;
	}

	public void setAdmissionCode(String admissionCode) {
		this.admissionCode = admissionCode;
	}

	public String getPatientCode() {
		return patientCode;
	}

	public void setPatientCode(String patientCode) {
		this.patientCode = patientCode;
	}

	public String getPatientName() {
		return patientName;
	}

	public void setPatientName(String patientName) {
		this.patientName = patientName;
	}

	public LocalDate getAdmissionDate() {
		return admissionDate;
	}

	public void setAdmissionDate(LocalDate admissionDate) {
		this.admissionDate = admissionDate;
	}

	public LocalDate getDischargeDate() {
		return dischargeDate;
	}

	public void setDischargeDate(LocalDate dischargeDate) {
		this.dischargeDate = dischargeDate;
	}

	public String getWard() {
		return ward;
	}

	public void setWard(String ward) {
		this.ward = ward;
	}

	public String getDepartment() {
		return department;
	}

	public void setDepartment(String department) {
		this.department = department;
	}

	public String getDoctor() {
		return doctor;
	}

	public void setDoctor(String doctor) {
		this.doctor = doctor;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

}