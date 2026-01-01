package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.repository.IlanRepository;
import com.kampus.takasuygulamasi.repository.KullaniciRepository;
import com.kampus.takasuygulamasi.service.IlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import java.security.Principal;

@Controller
public class HomeController {

    @Autowired private IlanService ilanService;
    @Autowired private KullaniciRepository kullaniciRepository;
    @Autowired private IlanRepository ilanRepository;

    @GetMapping("/")
    public String anaSayfa(Model model, Principal principal) {
        if (principal == null) {
            //giriş yapmayan kullanıcı
            model.addAttribute("toplamUye", kullaniciRepository.count());
            model.addAttribute("toplamIlan", ilanRepository.count());
            return "landing";
        } else {
            //giriş yapan kullanıcı
            model.addAttribute("ilanlar", ilanService.getAllIlanlar(null, null));
            return "index";
        }
    }
    
    @GetMapping("/hakkimizda")
    public String hakkimizda() {
        return "hakkimizda";
    }
}