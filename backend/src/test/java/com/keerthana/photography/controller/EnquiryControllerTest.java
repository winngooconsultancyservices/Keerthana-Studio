package com.keerthana.photography.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EnquiryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void submitValidEnquiryReturnsCreated() throws Exception {
        String futureDate = LocalDate.now().plusDays(14).toString();
        String payload = """
                {
                  "fullName": "Aarav Sharma",
                  "phoneNumber": "+91 98765 43210",
                  "email": "aarav@example.com",
                  "serviceType": "Wedding Photography",
                  "eventDate": "%s",
                  "message": "We would love full-day editorial wedding coverage for our ceremony."
                }
                """.formatted(futureDate);

        mockMvc.perform(post("/api/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("RECEIVED"))
                .andExpect(jsonPath("$.referenceId").isNotEmpty())
                .andExpect(jsonPath("$.serviceType").value("Wedding Photography"));
    }

    @Test
    void submitInvalidEnquiryReturnsBadRequestWithFieldErrors() throws Exception {
        String payload = """
                {
                  "fullName": "",
                  "phoneNumber": "123",
                  "email": "invalid-email",
                  "serviceType": "",
                  "eventDate": null,
                  "message": "Short"
                }
                """;

        mockMvc.perform(post("/api/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.message").exists());
    }
}
