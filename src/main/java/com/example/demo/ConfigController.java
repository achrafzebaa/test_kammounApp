package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
public class ConfigController {
    private final PlanRepository plans;
    private final RequiredDocRepository docs;
    private final CategoryRepository categories;

    public ConfigController(PlanRepository plans, RequiredDocRepository docs, CategoryRepository categories) {
        this.categories = categories;
        this.plans = plans;
        this.docs = docs;
    }

    // default values, only when the tables are empty
    @Bean
    CommandLineRunner defaults() {
        return args -> {
            if (categories.count() < 4) {
                var existing = categories.findAll().stream().map(Category::getName).toList();
                for (String n : List.of("Téléphones", "Ordinateurs", "TV & Son", "Électroménager", "Cuisine", "Meubles", "Gaming", "Accessoires"))
                    if (!existing.contains(n)) { Category item = new Category(); item.setName(n); categories.save(item); }
            }
            if (plans.count() == 0) { plan(6, 10, null); plan(10, 15, null); plan(12, 15, null); plan(18, 22, null); }
            if (docs.count() == 0) {
                for (String l : List.of("CIN", "Attestation de travail", "Fiche de paie", "RIB")) doc("PUBLIC", l);
                for (String l : List.of("CIN", "Attestation de travail", "3 fiches de paie", "Attestation CNSS", "RIB")) doc("PRIVATE", l);
                for (String l : List.of("CIN", "Attestation de pension", "RIB")) doc("RETIRED", l);
            }
        };
    }

    private Plan plan(int months, int percent, java.math.BigDecimal amount) {
        if (months < 2 || months > 36 || percent < 0 || percent > 100 || (amount != null && amount.signum() < 0)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Plan p = new Plan();
        p.months = months;
        p.percent = percent;
        p.amount = amount;
        return plans.save(p);
    }

    private RequiredDoc doc(String sector, String label) {
        if (!List.of("PUBLIC", "PRIVATE", "RETIRED").contains(sector) || label == null || label.isBlank()
                || label.contains("/") || label.contains("\\")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        RequiredDoc d = new RequiredDoc();
        d.sector = sector;
        d.label = label.trim();
        return docs.save(d);
    }

    @GetMapping("/api/config")
    public Map<String, Object> config() {
        return Map.of("plans", plans.findAll().stream().sorted(Comparator.comparingInt(p -> p.months)).toList(),
                      "docs", docs.findAll());
    }

    @PostMapping("/api/admin/plans")
    public Plan savePlan(@RequestBody Plan p) { return plan(p.months, p.percent, p.amount); }

    @DeleteMapping("/api/admin/plans/{months}")
    public void deletePlan(@PathVariable int months) { plans.deleteById(months); }

    @PostMapping("/api/admin/docs")
    public RequiredDoc saveDoc(@RequestBody RequiredDoc d) { return doc(d.sector, d.label); }

    @DeleteMapping("/api/admin/docs/{id}")
    public void deleteDoc(@PathVariable Long id) { docs.deleteById(id); }
}
