package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class ApiAuthController {

    private final KullaniciService kullaniciService;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public ApiAuthController(KullaniciService kullaniciService, PasswordEncoder passwordEncoder) {
        this.kullaniciService = kullaniciService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/giris")
    public ResponseEntity<?> girisYap(@RequestBody Map<String, String> loginRequest) {
        String kAdi = loginRequest.get("kullaniciAdi");
        String sifre = loginRequest.get("sifre");

        Kullanici kullanici = kullaniciService.findByKullaniciAdi(kAdi);

        if (kullanici != null && passwordEncoder.matches(sifre, kullanici.getSifre())) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Giriş Başarılı");
            response.put("kullaniciAdi", kullanici.getKullaniciAdi());
            response.put("rol", kullanici.getRol());
            response.put("universite", kullanici.getUniversite());
            response.put("adSoyad", kullanici.getAdSoyad());
            
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Hatalı giriş"));
        }
    }

    // ✅ YENİ EKLENEN KAYIT ENDPOINT'İ
    @PostMapping("/kayit")
    public ResponseEntity<?> kayitOl(@RequestBody Kullanici kullanici) {
        try {
            kullaniciService.registerUser(kullanici);
            return ResponseEntity.ok(Map.of("success", true, "message", "Kayıt başarılı!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Kayıt başarısız. Bilgileri kontrol edin."));
        }
    }
}