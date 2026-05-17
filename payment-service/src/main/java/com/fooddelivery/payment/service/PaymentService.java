package com.fooddelivery.payment.service;

import com.fooddelivery.payment.dto.OrderEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@Slf4j
@RequiredArgsConstructor
public class PaymentService {
    private final KafkaTemplate<String, OrderEvent> kafkaTemplate;
    private final Random random = new Random();

    public void processPayment(OrderEvent event) {
        log.info("[PAYMENT] Consuming ORDER_CREATED for order #{} (Correlation ID: {})", event.getOrderId(), event.getCorrelationId());
        log.info("[PAYMENT] Processing payment for order #{} (Amount: ${})", event.getOrderId(), event.getTotalPrice());

        // Simulate 2-3 seconds delay
        try {
            int delay = 2000 + random.nextInt(1000);
            Thread.sleep(delay);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("[PAYMENT] Payment processing interrupted for order #{}", event.getOrderId());
        }

        // Simulate 80% success rate
        boolean isSuccess = random.nextDouble() < 0.8;
        
        event.setTimestamp(LocalDateTime.now().toString());

        if (isSuccess) {
            log.info("[PAYMENT] Payment SUCCESS for order #{}", event.getOrderId());
            log.info("[PAYMENT] Publishing PAYMENT_SUCCESS to Kafka for order #{}", event.getOrderId());
            kafkaTemplate.send("PAYMENT_SUCCESS", String.valueOf(event.getOrderId()), event);
        } else {
            log.warn("[PAYMENT] Payment FAILED for order #{}", event.getOrderId());
            log.info("[PAYMENT] Publishing PAYMENT_FAILED to Kafka for order #{}", event.getOrderId());
            kafkaTemplate.send("PAYMENT_FAILED", String.valueOf(event.getOrderId()), event);
        }
    }
}
