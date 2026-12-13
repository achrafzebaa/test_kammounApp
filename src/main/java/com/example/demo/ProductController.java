package com.example.demo;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
public class ProductController {
    private final ProductRepository repo;
    private final Path imageDirectory;

    public ProductController(ProductRepository repo,
            @Value("${app.product-image-dir:uploads/products}") String imageDirectory) {
        this.repo = repo;
        this.imageDirectory = Paths.get(imageDirectory).toAbsolutePath().normalize();
    }

    @GetMapping("/api/products")
    public List<Product> all() { return repo.findAll(); }

    @PostMapping("/api/products")
    public Product create(@RequestBody Product item) { return repo.save(item); }

    @PutMapping("/api/products/{id}")
    public Product update(@PathVariable Long id, @RequestBody Product changes) {
        Product p = repo.findById(id).orElseThrow();
        p.setName(changes.getName());
        p.setBrand(changes.getBrand());
        p.setWarranty(changes.getWarranty());
        p.setDelivery(changes.getDelivery());
        p.setCategory(changes.getCategory());
        p.setDescription(changes.getDescription());
        p.setPrice(changes.getPrice());
        return repo.save(p);
    }

    @PostMapping(value = "/api/products/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Product uploadImage(@PathVariable Long id, @RequestParam("image") MultipartFile image) throws IOException {
        if (image.isEmpty()) throw new IllegalArgumentException("Veuillez choisir une image.");
        if (image.getSize() > 5 * 1024 * 1024) throw new IllegalArgumentException("Image trop volumineuse (5 Mo maximum).");

        String extension = switch (image.getContentType() == null ? "" : image.getContentType().toLowerCase(Locale.ROOT)) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException("Formats acceptés : JPG, PNG ou WEBP.");
        };

        Product product = repo.findById(id).orElseThrow();
        Files.createDirectories(imageDirectory);
        String filename = UUID.randomUUID() + extension;
        Path destination = imageDirectory.resolve(filename).normalize();
        if (!destination.startsWith(imageDirectory)) throw new IllegalArgumentException("Nom de fichier invalide.");
        image.transferTo(destination);

        String previous = product.getImageUrl();
        product.setImageUrl("/uploads/products/" + filename);
        Product saved = repo.save(product);
        if (previous != null && previous.startsWith("/uploads/products/")) {
            Path oldFile = imageDirectory.resolve(previous.substring("/uploads/products/".length())).normalize();
            if (oldFile.startsWith(imageDirectory) && !oldFile.equals(destination)) Files.deleteIfExists(oldFile);
        }
        return saved;
    }

    @DeleteMapping("/api/products/{id}")
    public void delete(@PathVariable Long id) { repo.deleteById(id); }
}
