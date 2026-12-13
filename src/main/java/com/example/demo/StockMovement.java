package com.example.demo;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class StockMovement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long productId;
    public String productName, reason;
    public int quantity, stockAfter;
    public LocalDateTime createdAt;

    public static StockMovement of(Product p, int quantity, String reason) {
        StockMovement m = new StockMovement();
        m.productId = p.getId();
        m.productName = p.getName();
        m.quantity = quantity;
        m.stockAfter = p.getStock();
        m.reason = reason;
        m.createdAt = LocalDateTime.now();
        return m;
    }
}
