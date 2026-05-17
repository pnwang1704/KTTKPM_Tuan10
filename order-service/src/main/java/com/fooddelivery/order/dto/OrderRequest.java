package com.fooddelivery.order.dto;

import lombok.Data;

@Data
public class OrderRequest {
    private Long userId;
    private Long foodId;
    private Integer quantity;
}
