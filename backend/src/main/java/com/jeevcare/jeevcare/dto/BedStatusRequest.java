
package com.jeevcare.jeevcare.dto;

import com.jeevcare.jeevcare.entity.BedStatus;

public class BedStatusRequest {

    private BedStatus status;

    public BedStatusRequest() {
    }

    public BedStatus getStatus() {
        return status;
    }

    public void setStatus(BedStatus status) {
        this.status = status;
    }
}
