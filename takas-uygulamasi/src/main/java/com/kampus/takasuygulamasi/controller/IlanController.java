package com.kampus.takasuygulamasi.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kategori;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.IlanService;
import com.kampus.takasuygulamasi.service.KullaniciService;
import com.kampus.takasuygulamasi.repository.KategoriRepository;

//fotoğraf eklemek içn import ettik
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;
import java.util.Base64;
import java.io.IOException;

import java.util.List;

@Controller
public class IlanController {

    private final IlanService ilanService;
    private final KullaniciService kullaniciService;
    private final KategoriRepository kategoriRepository;

    @Autowired
    public IlanController(IlanService ilanService, 
                          KullaniciService kullaniciService,
                          KategoriRepository kategoriRepository) {
        this.ilanService = ilanService;
        this.kullaniciService = kullaniciService;
        this.kategoriRepository = kategoriRepository;
    }

    @GetMapping("/ilanlar/ekle")
    public String ilanEklemeFormunuGoster(Model model) {
        model.addAttribute("ilan", new Ilan());
        model.addAttribute("kategoriler", kategoriRepository.findAll());
        return "ilan_ekle";
    }

    @PostMapping("/ilanlar/ekle")
    public String ilaniKaydet(@ModelAttribute Ilan ilan, 
                              @RequestParam("resimDosyasi") MultipartFile dosya,
                              @RequestParam Long kategoriId) {
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Kullanici kullanici = kullaniciService.findByKullaniciAdi(username);
        ilan.setKullanici(kullanici);
        
        Kategori secilenKategori = kategoriRepository.findById(kategoriId).orElse(null); 
        ilan.setKategori(secilenKategori);
        
        if (!dosya.isEmpty()) {
            try {
                //dosyayı base64 formatına çeviriyoruz
                String base64Resim = Base64.getEncoder().encodeToString(dosya.getBytes());
                
                ilan.setFotografUrl("data:image/jpeg;base64," + base64Resim);
                
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
        
        ilanService.createIlan(ilan); 
        
        return "redirect:/";
    }
    
    @GetMapping("/ilanlar")
    public String ilanlariListele(
            @RequestParam(required = false) String kategori, 
            @RequestParam(required = false) String arama,
            Model model) {
        
        List<Ilan> ilanlar = ilanService.getAllIlanlar(kategori, arama);
        model.addAttribute("ilanlar", ilanlar);
        model.addAttribute("kategoriler", kategoriRepository.findAll());
        
        return "index"; 
    }

    @GetMapping("/ilanlar/sil/{id}")
    public String ilaniSil(@PathVariable Long id) {
        ilanService.deleteIlanById(id);
        return "redirect:/";
    }

    @GetMapping("/ilanlar/yonet")
    public String ilanlariYonet(Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        List<Ilan> kullaniciIlanlari = ilanService.getKullaniciIlanlari(username);
        model.addAttribute("ilanlar", kullaniciIlanlari);
        
        return "ilan_yonet";
    }

    @GetMapping("/ilanlar/duzenle/{id}")
    public String ilanDuzenleFormu(@PathVariable Long id, Model model) {
        Ilan ilan = ilanService.getIlanById(id);
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!ilan.getKullanici().getKullaniciAdi().equals(auth.getName())) {
            return "redirect:/ilanlar/yonet?error=yetkisiz";
        }

        model.addAttribute("ilan", ilan);
        model.addAttribute("kategoriler", kategoriRepository.findAll());
        
        return "ilan_duzenle";
    }

    @PostMapping("/ilanlar/guncelle/{id}")
    public String ilaniGuncelle(@PathVariable Long id, 
                                @ModelAttribute Ilan ilanFormu,
                                @RequestParam("resimDosyasi") MultipartFile dosya,
                                @RequestParam Long kategoriId) {
        
        Ilan mevcutIlan = ilanService.getIlanById(id);
        
        //ilanı düzenleyen kişi, ilanın sahibi mi?
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String girisYapanKullanici = auth.getName();
        
        if (!mevcutIlan.getKullanici().getKullaniciAdi().equals(girisYapanKullanici)) {
            return "redirect:/ilanlar/yonet?error=yetkisiz";
        }

        mevcutIlan.setUrunAdi(ilanFormu.getUrunAdi());
        mevcutIlan.setAciklama(ilanFormu.getAciklama());

        Kategori kategori = kategoriRepository.findById(kategoriId).orElse(null);
        mevcutIlan.setKategori(kategori);

        if (!dosya.isEmpty()) {
            //kullanıcı yeni bir resim seçmiş, onu işle ve eskisinin yerine koy. yoksa eskisi kalsın
            try {
                String base64Resim = Base64.getEncoder().encodeToString(dosya.getBytes());
                mevcutIlan.setFotografUrl("data:image/jpeg;base64," + base64Resim);
            } catch (IOException e) {
                e.printStackTrace();
            }
        } 
        ilanService.createIlan(mevcutIlan); 
        
        return "redirect:/ilanlar/yonet";
    }

    @GetMapping("/ilanlar/detay/{id}")
    public String ilanDetay(@PathVariable Long id, Model model) {
        Ilan ilan = ilanService.getIlanById(id);
        model.addAttribute("ilan", ilan);
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication(); //şu anki kullanıcıyı bul
        if (auth != null && auth.isAuthenticated()) {
            model.addAttribute("currentUsername", auth.getName());
        }
        
        return "ilan_detay";
    }
}