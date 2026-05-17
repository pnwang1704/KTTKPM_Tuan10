package com.fooddelivery.order.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long userId;
    private Long foodId;
    private Integer quantity;
    private Double totalPrice;
    private String status; // PENDING, PAYMENT_SUCCESS, PAYMENT_FAILED
    private LocalDateTime createdAt;
}
