package com.fooddelivery.order.dto;

import lombok.Data;

@Data
public class FoodDto {
    private Long id;
    private String name;
    private Double price;
    private Boolean available;
}
