package com.fooddelivery.notification.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fooddelivery.notification.dto.OrderEvent;
import com.fooddelivery.notification.handler.NotificationWebSocketHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class PaymentResultConsumer {
    private final NotificationWebSocketHandler webSocketHandler;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "PAYMENT_SUCCESS", groupId = "notification-group")
    public void consumePaymentSuccess(OrderEvent event) {
        log.info("[NOTIFICATION] Consuming PAYMENT_SUCCESS for order #{} (Correlation ID: {})", event.getOrderId(), event.getCorrelationId());
        String msg = "Đơn hàng #" + event.getOrderId() + " thanh toán thành công!";
        log.info(msg);
        
        broadcastNotification(event.getOrderId(), event.getUserId(), "PAYMENT_SUCCESS", msg);
    }

    @KafkaListener(topics = "PAYMENT_FAILED", groupId = "notification-group")
    public void consumePaymentFailed(OrderEvent event) {
        log.info("[NOTIFICATION] Consuming PAYMENT_FAILED for order #{} (Correlation ID: {})", event.getOrderId(), event.getCorrelationId());
        String msg = "Thanh toán thất bại cho đơn hàng #" + event.getOrderId();
        log.info(msg);
        
        broadcastNotification(event.getOrderId(), event.getUserId(), "PAYMENT_FAILED", msg);
    }

    private void broadcastNotification(Long orderId, Long userId, String status, String message) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("orderId", orderId);
            payload.put("userId", userId);
            payload.put("status", status);
            payload.put("message", message);
            
            String json = objectMapper.writeValueAsString(payload);
            webSocketHandler.broadcast(json);
        } catch (Exception e) {
            log.error("[NOTIFICATION] Error creating websocket payload", e);
        }
    }
}
