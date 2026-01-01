package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.repository.IlanRepository;
import com.kampus.takasuygulamasi.repository.SikayetRepository;
import com.kampus.takasuygulamasi.service.IlanService; // ✅ SERVİS IMPORT EDİLDİ
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/admin")
public class AdminController {

    @Autowired private IlanRepository ilanRepository;
    @Autowired private SikayetRepository sikayetRepository;
    @Autowired private KullaniciService kullaniciService;
    @Autowired private IlanService ilanService; 

    @GetMapping
    public String adminPaneli(Model model) {
        if(!isAdmin()) return "redirect:/?error=yetkisiz";

        model.addAttribute("bekleyenIlanlar", ilanRepository.findByOnayliFalseOrderByTarihDesc());
        model.addAttribute("sikayetler", sikayetRepository.findAllByOrderByTarihDesc());
        
        return "admin_panel";
    }

    @GetMapping("/ilan-onayla/{id}")
    public String ilanOnayla(@PathVariable Long id) {
        if(!isAdmin()) return "redirect:/";
        
        Ilan ilan = ilanRepository.findById(id).orElse(null);
        if(ilan != null) {
            ilan.setOnayli(true);
            ilanRepository.save(ilan);
        }
        return "redirect:/admin";
    }

    @GetMapping("/ilan-sil/{id}")
    public String ilanSil(@PathVariable Long id) {
        if(!isAdmin()) return "redirect:/";
        ilanService.deleteIlanById(id); 
        return "redirect:/admin";
    }
    
    @GetMapping("/sikayet-sil/{id}")
    public String sikayetSil(@PathVariable Long id) {
        if(!isAdmin()) return "redirect:/";
        sikayetRepository.deleteById(id);
        return "redirect:/admin";
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici k = kullaniciService.findByKullaniciAdi(auth.getName());
        return k != null && "ROLE_ADMIN".equals(k.getRol());
    }
}