package com.fooddelivery.order.service;

import com.fooddelivery.order.dto.FoodDto;
import com.fooddelivery.order.dto.OrderEvent;
import com.fooddelivery.order.dto.OrderRequest;
import com.fooddelivery.order.entity.Order;
import com.fooddelivery.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {
    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;
    private final KafkaTemplate<String, OrderEvent> kafkaTemplate;

    @Value("${app.services.food-service-url}")
    private String foodServiceUrl;

    public Order createOrder(OrderRequest request) {
        log.info("[ORDER] Creating order for user #{} and food #{}", request.getUserId(), request.getFoodId());

        // 1. Validate food synchronously via REST
        String url = foodServiceUrl + "/api/foods/" + request.getFoodId();
        FoodDto food;
        try {
            food = restTemplate.getForObject(url, FoodDto.class);
        } catch (Exception e) {
            log.error("[ORDER] Failed to validate food #{} via REST", request.getFoodId(), e);
            throw new RuntimeException("Food validation service unavailable");
        }

        if (food == null) {
            throw new RuntimeException("Food item not found");
        }
        if (!Boolean.TRUE.equals(food.getAvailable())) {
            throw new RuntimeException("Food item is currently not available");
        }

        // 2. Save order
        Double totalPrice = food.getPrice() * request.getQuantity();
        Order order = Order.builder()
                .userId(request.getUserId())
                .foodId(request.getFoodId())
                .quantity(request.getQuantity())
                .totalPrice(totalPrice)
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .build();
        
        order = orderRepository.save(order);
        log.info("[ORDER] Saved order #{} with PENDING status", order.getId());

        // 3. Publish ORDER_CREATED event
        String correlationId = UUID.randomUUID().toString();
        OrderEvent orderEvent = OrderEvent.builder()
                .orderId(order.getId())
                .userId(order.getUserId())
                .foodId(order.getFoodId())
                .totalPrice(order.getTotalPrice())
                .correlationId(correlationId)
                .timestamp(LocalDateTime.now().toString())
                .build();

        log.info("[ORDER] Publishing ORDER_CREATED to Kafka for order #{} (Correlation ID: {})", order.getId(), correlationId);
        kafkaTemplate.send("ORDER_CREATED", String.valueOf(order.getId()), orderEvent);

        return order;
    }
}
