package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/kullanici")
public class ApiKullaniciController {

    @Autowired private KullaniciService kullaniciService;
    @Autowired private PasswordEncoder passwordEncoder; 

    // PROFİL BİLGİLERİNİ GETİR
    @GetMapping("/profil")
    public ResponseEntity<?> getProfil() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth.getName();
        Kullanici kullanici = kullaniciService.findByKullaniciAdi(currentUsername);
        
        if (kullanici == null) return ResponseEntity.notFound().build();
        
        kullanici.setSifre(null); 
        return ResponseEntity.ok(kullanici);
    }

    // PROFİL GÜNCELLE
    @PutMapping("/guncelle")
    public ResponseEntity<?> profilGuncelle(@RequestBody Map<String, String> veri) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth.getName();
        
        Kullanici guncellenecekVeriler = new Kullanici();

        // 1. Ad Soyad
        if (veri.containsKey("adSoyad")) {
            guncellenecekVeriler.setAdSoyad(veri.get("adSoyad"));
        }

        // 2. Üniversite
        if (veri.containsKey("universite")) {
            guncellenecekVeriler.setUniversite(veri.get("universite"));
        }

        // 3. Şifre
        if (veri.containsKey("sifre") && !veri.get("sifre").isEmpty()) {
            guncellenecekVeriler.setSifre(passwordEncoder.encode(veri.get("sifre")));
        }

        // ✅ ARTIK "SAVE" YERİNE ZATEN VAR OLAN BU METODU KULLANIYORUZ
        // Bu sayede "method undefined" hatası alman imkansız.
        kullaniciService.updateKullanici(currentUsername, guncellenecekVeriler);
        
        // Güncel halini geri dön (Frontend için)
        Kullanici sonHali = kullaniciService.findByKullaniciAdi(currentUsername);
        sonHali.setSifre(null);

        return ResponseEntity.ok(Map.of("message", "Profil güncellendi", "user", sonHali));
    }
}