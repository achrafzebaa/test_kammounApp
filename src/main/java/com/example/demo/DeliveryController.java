package com.example.demo;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
public class DeliveryController {
    private final ShopOrderRepository orders;

    public DeliveryController(ShopOrderRepository orders) { this.orders = orders; }

    private ShopOrder find(String code) {
        return orders.findByDeliveryCode(code)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // only what the delivery person needs: no CIN, salary or documents
    private Map<String, Object> view(ShopOrder o) {
        return Map.of("id", o.id, "name", o.name, "phone", o.phone, "address", o.address,
            "method", o.method, "total", o.total, "status", o.status,
            "items", o.items.stream().map(i -> i.quantity + " x " + i.productName).toList());
    }

    @Transactional(readOnly = true)
    @GetMapping("/api/delivery/{code}")
    public Map<String, Object> scan(@PathVariable String code) { return view(find(code)); }

    @Transactional
    @PostMapping("/api/delivery/{code}")
    public Map<String, Object> deliver(@PathVariable String code) {
        ShopOrder o = find(code);
        if (!o.status.equals("CONFIRMED")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        o.status = "DELIVERED";
        return view(o);
    }
}
