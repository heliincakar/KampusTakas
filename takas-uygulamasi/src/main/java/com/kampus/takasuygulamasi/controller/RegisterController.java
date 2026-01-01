package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class RegisterController {

    @Autowired
    private KullaniciService kullaniciService;

    @GetMapping("/register")
    public String kayitFormunuGoster(Model model) {
        model.addAttribute("kullanici", new Kullanici());
        return "register";
    }

    @PostMapping("/register")
    public String kayitOl(@ModelAttribute Kullanici kullanici) {
        kullaniciService.registerUser(kullanici); 
        
        return "redirect:/login?success";
    }
}