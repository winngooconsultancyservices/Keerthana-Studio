package com.keerthana.photography.model;

import java.time.Instant;
import java.time.LocalDate;

public class Enquiry {

    private final String referenceId;
    private final String fullName;
    private final String phoneNumber;
    private final String email;
    private final String serviceType;
    private final LocalDate eventDate;
    private final String message;
    private final Instant submittedAt;

    public Enquiry(
            String referenceId,
            String fullName,
            String phoneNumber,
            String email,
            String serviceType,
            LocalDate eventDate,
            String message,
            Instant submittedAt
    ) {
        this.referenceId = referenceId;
        this.fullName = fullName;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.serviceType = serviceType;
        this.eventDate = eventDate;
        this.message = message;
        this.submittedAt = submittedAt;
    }

    public String getReferenceId() {
        return referenceId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getEmail() {
        return email;
    }

    public String getServiceType() {
        return serviceType;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public String getMessage() {
        return message;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }
}
