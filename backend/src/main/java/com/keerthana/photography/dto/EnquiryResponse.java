package com.keerthana.photography.dto;

import java.time.Instant;

public class EnquiryResponse {

    private final String referenceId;
    private final String status;
    private final String message;
    private final String serviceType;
    private final Instant submittedAt;

    public EnquiryResponse(
            String referenceId,
            String status,
            String message,
            String serviceType,
            Instant submittedAt
    ) {
        this.referenceId = referenceId;
        this.status = status;
        this.message = message;
        this.serviceType = serviceType;
        this.submittedAt = submittedAt;
    }

    public String getReferenceId() {
        return referenceId;
    }

    public String getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public String getServiceType() {
        return serviceType;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }
}
