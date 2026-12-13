package com.example.demo;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class CategoryController {
    private final CategoryRepository repo;

    public CategoryController(CategoryRepository repo) { this.repo = repo; }

    @GetMapping("/api/categories")
    public List<Category> all() { return repo.findAll(); }

    @PostMapping("/api/categories")
    public Category create(@RequestBody Category item) { return repo.save(item); }
}
