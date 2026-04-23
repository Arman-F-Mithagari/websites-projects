package com.inventory.inventory_system.repository;

import com.inventory.inventory_system.model.Product;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface productRepository extends JpaRepository<Product, Long> {

    Product save(Product p);

    List<Product> findAll();

    void deleteById(Long id);
}