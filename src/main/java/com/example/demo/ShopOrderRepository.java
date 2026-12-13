package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShopOrderRepository extends JpaRepository<ShopOrder, Long> {
    List<ShopOrder> findByEmail(String email);
    java.util.Optional<ShopOrder> findByDeliveryCode(String deliveryCode);
}
