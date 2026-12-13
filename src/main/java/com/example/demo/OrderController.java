package com.example.demo;

import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.math.*;
import java.nio.file.*;
import java.time.LocalDate;
import java.util.*;

@RestController
public class OrderController {
    private static final Path UPLOADS = Path.of("private-uploads"); // never served publicly
    private final ShopOrderRepository orders;
    private final ProductRepository products;

    private final StockMovementRepository movements;
    private final PlanRepository plans;
    private final RequiredDocRepository docs;

    public OrderController(ShopOrderRepository orders, ProductRepository products, StockMovementRepository movements,
            PlanRepository plans, RequiredDocRepository docs) {
        this.plans = plans;
        this.docs = docs;
        this.movements = movements;
        this.orders = orders;
        this.products = products;
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    @Transactional(rollbackFor = Exception.class)
    @PostMapping("/api/orders")
    public ShopOrder create(Authentication auth,
            @RequestParam String name, @RequestParam String phone, @RequestParam String address,
            @RequestParam String method, @RequestParam List<Long> productId, @RequestParam List<Integer> quantity,
            @RequestParam(defaultValue = "0") int months,
            @RequestParam(required = false) String sector,
            @RequestParam(required = false) String cinNumber,
            @RequestParam(required = false) String job,
            @RequestParam(required = false) BigDecimal salary,
            @RequestParam Map<String, MultipartFile> files) throws IOException {
        if (productId.isEmpty() || productId.size() != quantity.size() || new HashSet<>(productId).size() != productId.size())
            throw bad("Invalid cart");
        if (!method.equals("ESPECES") && !method.equals("TRAITE")) throw bad("Unknown payment method");

        ShopOrder o = new ShopOrder();
        o.email = auth.getName();
        o.name = name;
        o.phone = phone;
        o.address = address;
        o.method = method;
        for (int k = 0; k < productId.size(); k++) {
            Product p = products.findById(productId.get(k)).orElseThrow(() -> bad("Unknown product"));
            int q = quantity.get(k);
            if (q < 1 || q > p.getStock()) throw bad("Not enough stock");
            ShopOrder.Item item = new ShopOrder.Item();
            item.productId = p.getId();
            item.productName = p.getName();
            item.quantity = q;
            item.price = p.getPrice();
            o.items.add(item);
            o.total = o.total.add(p.getPrice().multiply(BigDecimal.valueOf(q)));
        }

        if (method.equals("TRAITE")) {
            Plan plan = plans.findById(months).orElseThrow(() -> bad("Choose an available duration"));
            if (sector == null || !List.of("PUBLIC", "PRIVATE", "RETIRED").contains(sector)) throw bad("Choose your work status");
            if (cinNumber == null || !cinNumber.matches("\\d{8}")) throw bad("CIN must be 8 digits");
            if (job == null || job.isBlank() || salary == null || salary.signum() <= 0) throw bad("Job and salary required");
            o.sector = sector;
            o.cinNumber = cinNumber;
            o.job = job;
            o.salary = salary;
            o.months = months;
            o.total = o.total.multiply(BigDecimal.valueOf(100 + plan.percent)).divide(BigDecimal.valueOf(100), 3, RoundingMode.HALF_UP)
                .add(plan.amount == null ? BigDecimal.ZERO : plan.amount);
            for (RequiredDoc d : docs.findAll())
                if (d.sector.equals(sector)) o.documents.put(d.label, save(files.get("doc" + d.id)));
        }
        return orders.save(o);
    }

    private String save(MultipartFile f) throws IOException {
        if (f == null || f.isEmpty()) throw bad("A document is missing");
        String ext = switch (String.valueOf(f.getContentType())) {
            case "application/pdf" -> ".pdf";
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            default -> throw bad("Only PDF, JPG or PNG");
        };
        Files.createDirectories(UPLOADS);
        String file = UUID.randomUUID() + ext;
        try (var in = f.getInputStream()) { Files.copy(in, UPLOADS.resolve(file)); }
        return file;
    }

    @GetMapping("/api/orders")
    public List<ShopOrder> mine(Authentication auth) { return orders.findByEmail(auth.getName()); }

    @GetMapping("/api/admin/orders")
    public List<ShopOrder> all() { return orders.findAll(); }

    @Transactional
    @PostMapping("/api/admin/orders/{id}/{decision}")
    public ShopOrder decide(@PathVariable Long id, @PathVariable String decision) {
        ShopOrder o = orders.findById(id).orElseThrow(() -> bad("Unknown order"));
        if (!o.status.equals("PENDING")) throw bad("Already processed");
        if (decision.equals("reject")) { o.status = "REJECTED"; return o; }
        if (!decision.equals("confirm")) throw bad("Unknown action");
        for (ShopOrder.Item i : o.items) {
            Product p = products.findById(i.productId).orElseThrow(() -> bad("Unknown product"));
            if (p.getStock() < i.quantity) throw bad("Not enough stock");
            p.setStock(p.getStock() - i.quantity);
            movements.save(StockMovement.of(p, -i.quantity, "Commande n° " + o.id));
        }
        BigDecimal left = o.total;
        for (int m = 1; m <= o.months; m++) {
            ShopOrder.Installment part = new ShopOrder.Installment();
            part.dueDate = LocalDate.now().plusMonths(m);
            part.amount = m == o.months ? left : o.total.divide(BigDecimal.valueOf(o.months), 3, RoundingMode.DOWN);
            left = left.subtract(part.amount);
            o.installments.add(part);
        }
        o.status = "CONFIRMED";
        o.deliveryCode = UUID.randomUUID().toString();
        return o;
    }

    @Transactional
    @PostMapping("/api/admin/orders/{id}/paid/{index}")
    public ShopOrder paid(@PathVariable Long id, @PathVariable int index) {
        ShopOrder o = orders.findById(id).orElseThrow(() -> bad("Unknown order"));
        if (index < 0 || index >= o.installments.size()) throw bad("Unknown installment");
        o.installments.get(index).paid = true;
        return o;
    }

    @GetMapping("/api/admin/orders/{id}/documents/{type}")
    public ResponseEntity<Resource> document(@PathVariable Long id, @PathVariable String type) {
        String file = orders.findById(id).map(o -> o.documents.get(type))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (file == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + file)
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(new FileSystemResource(UPLOADS.resolve(file)));
    }
}
