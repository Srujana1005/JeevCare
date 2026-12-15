
package com.jeevcare.jeevcare.dto;

public class DashboardSummaryResponse {

    private long totalPatients;
    private long currentlyAdmitted;
    private long discharged;
    private long todaysAdmissions;

    public DashboardSummaryResponse(
            long totalPatients,
            long currentlyAdmitted,
            long discharged,
            long todaysAdmissions) {

        this.totalPatients = totalPatients;
        this.currentlyAdmitted = currentlyAdmitted;
        this.discharged = discharged;
        this.todaysAdmissions = todaysAdmissions;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public long getCurrentlyAdmitted() {
        return currentlyAdmitted;
    }

    public long getDischarged() {
        return discharged;
    }

    public long getTodaysAdmissions() {
        return todaysAdmissions;
    }
}
