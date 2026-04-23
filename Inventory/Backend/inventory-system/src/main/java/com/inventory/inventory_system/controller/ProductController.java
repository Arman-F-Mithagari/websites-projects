package com.inventory.inventory_system.controller;

import com.inventory.inventory_system.model.Product;
import com.inventory.inventory_system.repository.productRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
public class ProductController {

    @Autowired
    private productRepository repo;

    @PostMapping("/add")
    public Product addProduct(@RequestBody Product p) {
        return repo.save(p);
    }

    @GetMapping("/products")
    public List<Product> getAll() {
        return repo.findAll();
    }

    @DeleteMapping("/delete/{id}")
    public String deleteProduct(@PathVariable Long id) {
        repo.deleteById(id);
        return "Deleted product with id: " + id;
    }
}
