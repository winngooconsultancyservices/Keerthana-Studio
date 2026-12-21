package com.keerthana.photography.service;

import com.keerthana.photography.dto.EnquiryRequest;
import com.keerthana.photography.dto.EnquiryResponse;
import com.keerthana.photography.model.Enquiry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.Year;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class EnquiryService {

    private static final Logger log = LoggerFactory.getLogger(EnquiryService.class);

    public static final List<String> SUPPORTED_SERVICES = List.of(
            "Wedding Photography",
            "Pre-Wedding Photography",
            "Couple Photography",
            "Portrait Photography",
            "Birthday Photography",
            "Event Photography",
            "Candid Photography",
            "Outdoor Photography"
    );

    private final List<Enquiry> enquiries = new CopyOnWriteArrayList<>();
    private final AtomicInteger sequence = new AtomicInteger(0);

    public EnquiryResponse createEnquiry(EnquiryRequest request) {
        String normalizedService = request.getServiceType().trim();
        if (!SUPPORTED_SERVICES.contains(normalizedService)) {
            throw new IllegalArgumentException(
                    "Invalid photography service selected. Please choose one of the available studio services."
            );
        }

        int number = sequence.incrementAndGet();
        String referenceId = String.format("KP-%d-%04d", Year.now().getValue(), number);
        Instant now = Instant.now();

        Enquiry enquiry = new Enquiry(
                referenceId,
                request.getFullName().trim(),
                request.getPhoneNumber().trim(),
                request.getEmail().trim().toLowerCase(),
                normalizedService,
                request.getEventDate(),
                request.getMessage().trim(),
                now
        );

        enquiries.add(enquiry);
        log.info(
                "Received new photography enquiry [{}] for '{}' on {} from {}",
                referenceId,
                enquiry.getServiceType(),
                enquiry.getEventDate(),
                enquiry.getEmail()
        );

        return new EnquiryResponse(
                referenceId,
                "RECEIVED",
                String.format(
                        "Thank you, %s! Your %s enquiry for %s has been received. We will contact you shortly.",
                        enquiry.getFullName(),
                        enquiry.getServiceType(),
                        enquiry.getEventDate()
                ),
                enquiry.getServiceType(),
                now
        );
    }

    public List<Enquiry> getAllEnquiries() {
        return Collections.unmodifiableList(enquiries);
    }

    public List<String> getSupportedServices() {
        return SUPPORTED_SERVICES;
    }
}
