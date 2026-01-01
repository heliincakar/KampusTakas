package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kategori;
import com.kampus.takasuygulamasi.repository.KategoriRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/kategoriler")
@CrossOrigin(origins = "*")
public class ApiKategoriController {

    @Autowired
    private KategoriRepository kategoriRepository;

    @GetMapping
    public List<Kategori> tumKategoriler() {
        return kategoriRepository.findAll();
    }
}