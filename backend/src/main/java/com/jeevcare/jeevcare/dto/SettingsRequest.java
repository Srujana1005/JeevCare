
package com.jeevcare.jeevcare.dto;

public class SettingsRequest {

    private String hospitalName;
    private String address;
    private String phone;
    private String email;

    private boolean notifyPatientRegistration;
    private boolean notifyAdmission;
    private boolean notifyDischarge;
    private boolean notifyReadmission;
    private boolean notifyBedUpdates;

    private String dateFormat;
    private String timeFormat;
    private Integer recordsPerPage;

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public boolean isNotifyPatientRegistration() { return notifyPatientRegistration; }
    public void setNotifyPatientRegistration(boolean value) { this.notifyPatientRegistration = value; }

    public boolean isNotifyAdmission() { return notifyAdmission; }
    public void setNotifyAdmission(boolean value) { this.notifyAdmission = value; }

    public boolean isNotifyDischarge() { return notifyDischarge; }
    public void setNotifyDischarge(boolean value) { this.notifyDischarge = value; }

    public boolean isNotifyReadmission() { return notifyReadmission; }
    public void setNotifyReadmission(boolean value) { this.notifyReadmission = value; }

    public boolean isNotifyBedUpdates() { return notifyBedUpdates; }
    public void setNotifyBedUpdates(boolean value) { this.notifyBedUpdates = value; }

    public String getDateFormat() { return dateFormat; }
    public void setDateFormat(String dateFormat) { this.dateFormat = dateFormat; }

    public String getTimeFormat() { return timeFormat; }
    public void setTimeFormat(String timeFormat) { this.timeFormat = timeFormat; }

    public Integer getRecordsPerPage() { return recordsPerPage; }
    public void setRecordsPerPage(Integer recordsPerPage) { this.recordsPerPage = recordsPerPage; }
}
