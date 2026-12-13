package com.example.fooddelivery.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    public void sendEmail(Long userId, String subject, String message) {
        log.info("Sending email to user {}: {}", userId, subject);
        log.debug("Email content: {}", message);
    }

    public void sendEmail(String email, String subject, String message) {
        log.info("Sending email to {}: {}", email, subject);
        log.debug("Email content: {}", message);
    }
}