package com.kampus.takasuygulamasi.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.KullaniciService;

@Controller
public class KullaniciController {

    private final KullaniciService kullaniciService;

    @Autowired
    public KullaniciController(KullaniciService kullaniciService) {
        this.kullaniciService = kullaniciService;
    }
    @GetMapping("/login")
    public String loginSayfasi() {
        return "login";
    }
}