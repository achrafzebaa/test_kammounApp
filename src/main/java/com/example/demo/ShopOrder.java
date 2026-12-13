package com.example.demo;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Entity
public class ShopOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String email, name, phone, address, method;
    public String status = "PENDING";
    public BigDecimal total = BigDecimal.ZERO;
    public int months;
    public String deliveryCode;
    public String sector, cinNumber, job;
    public BigDecimal salary;

    @ElementCollection
    public List<Item> items = new ArrayList<>();

    @ElementCollection
    public List<Installment> installments = new ArrayList<>();

    @JsonIgnore @ElementCollection
    public Map<String, String> documents = new HashMap<>();

    public Set<String> getDocumentTypes() { return documents.keySet(); }

    @Embeddable
    public static class Item {
        public Long productId;
        public String productName;
        public int quantity;
        public BigDecimal price;
    }

    @Embeddable
    public static class Installment {
        public LocalDate dueDate;
        public BigDecimal amount;
        public boolean paid;
    }
}
