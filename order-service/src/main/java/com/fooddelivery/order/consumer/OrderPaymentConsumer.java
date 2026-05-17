package com.fooddelivery.order.consumer;

import com.fooddelivery.order.dto.OrderEvent;
import com.fooddelivery.order.entity.Order;
import com.fooddelivery.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@Slf4j
@RequiredArgsConstructor
public class OrderPaymentConsumer {
    private final OrderRepository orderRepository;

    @KafkaListener(topics = "PAYMENT_SUCCESS", groupId = "order-group")
    public void consumePaymentSuccess(OrderEvent event) {
        log.info("[ORDER] Consumed PAYMENT_SUCCESS for order #{} (Correlation ID: {})", event.getOrderId(), event.getCorrelationId());
        updateOrderStatus(event.getOrderId(), "PAYMENT_SUCCESS");
    }

    @KafkaListener(topics = "PAYMENT_FAILED", groupId = "order-group")
    public void consumePaymentFailed(OrderEvent event) {
        log.info("[ORDER] Consumed PAYMENT_FAILED for order #{} (Correlation ID: {})", event.getOrderId(), event.getCorrelationId());
        updateOrderStatus(event.getOrderId(), "PAYMENT_FAILED");
    }

    private void updateOrderStatus(Long orderId, String status) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(status);
            orderRepository.save(order);
            log.info("[ORDER] Updated order #{} status to {}", orderId, status);
        } else {
            log.error("[ORDER] Order #{} not found to update status to {}", orderId, status);
        }
    }
}
