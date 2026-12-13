package com.example.fooddelivery.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class PushNotificationService {

    public void sendPushNotification(Long userId, String title, String body) {
        log.info("Sending push notification to user {}: {} - {}", userId, title, body);
    }

    public void sendPushNotification(String deviceToken, String title, String body) {
        log.info("Sending push notification to device: {} - {}", title, body);
    }
}