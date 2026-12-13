package com.example.demo;

import jakarta.persistence.*;

@Entity
public class RequiredDoc {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String sector, label;
}
