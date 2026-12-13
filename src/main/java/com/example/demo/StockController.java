package com.example.demo;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
public class StockController {
    private final ProductRepository products;
    private final StockMovementRepository movements;

    public StockController(ProductRepository products, StockMovementRepository movements) {
        this.products = products;
        this.movements = movements;
    }

    record Change(Long productId, int quantity, String reason) {}

    @GetMapping("/api/admin/stock")
    public List<StockMovement> history() { return movements.findAll(); }

    @Transactional
    @PostMapping("/api/admin/stock")
    public StockMovement move(@RequestBody Change c) {
        Product p = products.findById(c.productId()).orElseThrow();
        int after = p.getStock() + c.quantity();
        if (c.quantity() == 0 || after < 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        p.setStock(after);
        return movements.save(StockMovement.of(p, c.quantity(), c.reason()));
    }
}
