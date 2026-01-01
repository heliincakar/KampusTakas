package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.dto.ChatMesaji;
import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.model.Mesaj;
import com.kampus.takasuygulamasi.repository.MesajRepository;
import com.kampus.takasuygulamasi.service.IlanService;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mesajlar")
public class ApiMesajController {

    @Autowired private MesajRepository mesajRepository;
    @Autowired private KullaniciService kullaniciService;
    @Autowired private IlanService ilanService;

    @GetMapping("/kutusu")
    public ResponseEntity<List<Mesaj>> getMesajKutusu() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici ben = kullaniciService.findByKullaniciAdi(auth.getName());
        return ResponseEntity.ok(mesajRepository.findKullaniciMesajlari(ben.getId()));
    }

    @GetMapping("/sohbet")
    public ResponseEntity<List<Mesaj>> getSohbetDetayi(@RequestParam Long ilanId, @RequestParam Long karsiTarafId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici ben = kullaniciService.findByKullaniciAdi(auth.getName());
        return ResponseEntity.ok(mesajRepository.findSohbetDetayi(ben.getId(), karsiTarafId, ilanId));
    }

    @PostMapping("/gonder")
    public ResponseEntity<?> mesajGonder(@RequestBody ChatMesaji gelenMesaj) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Kullanici gonderen = kullaniciService.findByKullaniciAdi(auth.getName());

            Ilan ilan = ilanService.getIlanById(gelenMesaj.getIlanId());
            if (ilan == null) return ResponseEntity.badRequest().body("İlan bulunamadı");

            Kullanici alici = kullaniciService.getKullaniciById(gelenMesaj.getAliciId());
            if (alici == null) return ResponseEntity.badRequest().body("Alıcı bulunamadı");

            if (gonderen.getId().equals(alici.getId())) {
                return ResponseEntity.badRequest().body("Kendine mesaj atamazsın");
            }

            Mesaj mesaj = new Mesaj();
            mesaj.setGonderen(gonderen);
            mesaj.setAlici(alici);
            mesaj.setIlan(ilan);
            mesaj.setIcerik(gelenMesaj.getIcerik());
            mesaj.setTarih(LocalDateTime.now());

            mesajRepository.save(mesaj);
            
            return ResponseEntity.ok(Map.of("message", "Mesaj gönderildi", "id", mesaj.getId()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Hata: " + e.getMessage());
        }
    }
}