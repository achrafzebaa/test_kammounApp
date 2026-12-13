package com.example.demo;

import jakarta.persistence.*;

@Entity
public class Plan {
    @Id public int months;
    public int percent;
    public java.math.BigDecimal amount; // fixed increase in DT
}
