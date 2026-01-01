package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kategori;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.repository.KategoriRepository;
import com.kampus.takasuygulamasi.service.IlanService;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ilanlar")
public class ApiIlanController {

    @Autowired private IlanService ilanService;
    @Autowired private KullaniciService kullaniciService;
    @Autowired private KategoriRepository kategoriRepository;

    // 1. ANA SAYFA İÇİN (SADECE ONAYLI İLANLAR)
    @GetMapping
    public ResponseEntity<List<Ilan>> tumOnayliIlanlar() {
        // Service içindeki metot zaten "Onaylı" olanları getiriyor
        return ResponseEntity.ok(ilanService.getAllIlanlar(null, null));
    }

    // 2. PROFİL İÇİN (BENİM TÜM İLANLARIM - ONAYLI/ONAYSIZ)
    @GetMapping("/benim")
    public ResponseEntity<List<Ilan>> benimIlanlarim() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        // Bu metot onay durumuna bakmaksızın kullanıcının ilanlarını getirir
        return ResponseEntity.ok(ilanService.getKullaniciIlanlari(username));
    }

    // 3. İLAN DETAYI
    @GetMapping("/{id}")
    public ResponseEntity<?> getIlanDetay(@PathVariable Long id) {
        Ilan ilan = ilanService.getIlanById(id);
        if (ilan == null) return ResponseEntity.notFound().build();

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = auth != null ? auth.getName() : "";
        
        boolean isOwner = false;
        if (ilan.getKullanici() != null) {
            isOwner = ilan.getKullanici().getKullaniciAdi().equals(currentUsername);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("ilan", ilan);
        response.put("isOwner", isOwner);
        return ResponseEntity.ok(response);
    }

    // 4. İLAN EKLEME (WEB FORMATINA %100 UYUMLU)
    @PostMapping(value = "/ekle", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> ilanEkle(
            @RequestParam("urunAdi") String urunAdi,
            @RequestParam("aciklama") String aciklama,
            @RequestParam("kategoriAdi") String kategoriAdi,
            @RequestPart(value = "fotograf", required = false) MultipartFile fotograf) {

        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Kullanici kullanici = kullaniciService.findByKullaniciAdi(auth.getName());

            Ilan ilan = new Ilan();
            ilan.setUrunAdi(urunAdi);
            ilan.setAciklama(aciklama);
            ilan.setKullanici(kullanici);
            ilan.setOnayli(false); // GÜVENLİK: Varsayılan olarak onaysız!

            // Kategori Eşleştirme
            Kategori kategori = kategoriRepository.findByAd(kategoriAdi);
            // Eğer tam isimle bulamazsa, veritabanındaki ilk kategoriyi verelim (Hata almamak için)
            if (kategori == null) {
                List<Kategori> hepsi = kategoriRepository.findAll();
                if(!hepsi.isEmpty()) kategori = hepsi.get(0);
            }
            ilan.setKategori(kategori);

            // RESİM İŞLEME (Web Admin Panelinde görünmesi için kritik nokta)
         // Resim İşleme Kısmı
            if (fotograf != null && !fotograf.isEmpty()) {
                String base64Resim = Base64.getEncoder().encodeToString(fotograf.getBytes());
                // 👇 BAŞINA "data:image..." EKLİYORUZ Kİ ADMIN PANELİ GÖREBİLSİN
                ilan.setFotografUrl("data:image/jpeg;base64," + base64Resim);
            }

            ilanService.createIlan(ilan);
            return ResponseEntity.ok(Map.of("message", "İlan başarıyla eklendi", "id", ilan.getId()));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Hata: " + e.getMessage());
        }
    }
    
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> ilanGuncelle(
            @PathVariable Long id,
            @RequestParam("urunAdi") String urunAdi,
            @RequestParam("aciklama") String aciklama,
            @RequestParam("kategoriAdi") String kategoriAdi,
            @RequestPart(value = "fotograf", required = false) MultipartFile fotograf) {

        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Ilan mevcutIlan = ilanService.getIlanById(id);

            if (mevcutIlan == null) return ResponseEntity.notFound().build();

            // Sadece sahibi güncelleyebilir
            if (!mevcutIlan.getKullanici().getKullaniciAdi().equals(auth.getName())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Bu ilanı düzenleyemezsiniz");
            }

            mevcutIlan.setUrunAdi(urunAdi);
            mevcutIlan.setAciklama(aciklama);
            
            // Tekrar onaya düşsün mü? Güvenlik için EVET.
            mevcutIlan.setOnayli(false); 

            // Kategori Güncelle
            Kategori kategori = kategoriRepository.findByAd(kategoriAdi);
            if (kategori != null) mevcutIlan.setKategori(kategori);

            // Resim varsa güncelle, yoksa eskisi kalsın
            if (fotograf != null && !fotograf.isEmpty()) {
                String base64Resim = Base64.getEncoder().encodeToString(fotograf.getBytes());
                mevcutIlan.setFotografUrl("data:image/jpeg;base64," + base64Resim);
            }

            ilanService.createIlan(mevcutIlan); // Save işlemi yapar
            return ResponseEntity.ok(Map.of("message", "İlan güncellendi (Onay bekliyor)"));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Hata: " + e.getMessage());
        }
    }
}