package com.fooddelivery.payment.consumer;

import com.fooddelivery.payment.dto.OrderEvent;
import com.fooddelivery.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@Slf4j
@RequiredArgsConstructor
public class OrderCreatedConsumer {
    private final PaymentService paymentService;

    @KafkaListener(topics = "ORDER_CREATED", groupId = "payment-group")
    public void consumeOrderCreated(OrderEvent event) {
        log.info("[PAYMENT] Consumed ORDER_CREATED event for order #{}", event.getOrderId());
        paymentService.processPayment(event);
    }
}
