package com.fooddelivery.user.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private Long id;
    private String username;
    private String role;
    private String token; // For mock login, we can just return a dummy token or standard string
}
