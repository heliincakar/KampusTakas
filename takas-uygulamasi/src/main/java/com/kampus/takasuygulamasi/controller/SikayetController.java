package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.model.Sikayet;
import com.kampus.takasuygulamasi.repository.SikayetRepository;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class SikayetController {

    @Autowired private SikayetRepository sikayetRepository;
    @Autowired private KullaniciService kullaniciService;

    @PostMapping("/sikayet/et")
    public String sikayetEt(@RequestParam String konu, 
                            @RequestParam Long ilgiliId, 
                            @RequestParam String aciklama,
                            @RequestParam(required = false) String returnUrl) {
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici sikayetEden = kullaniciService.findByKullaniciAdi(auth.getName());

        Sikayet sikayet = new Sikayet();
        sikayet.setKonu(konu);
        sikayet.setIlgiliId(ilgiliId);
        sikayet.setAciklama(aciklama);
        sikayet.setSikayetEden(sikayetEden);
        
        sikayetRepository.save(sikayet);
        
        return "redirect:" + (returnUrl != null ? returnUrl : "/");
    }
}