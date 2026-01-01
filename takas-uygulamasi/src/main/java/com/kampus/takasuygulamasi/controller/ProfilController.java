package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam; // <-- İŞTE BU EKSİKTİ! ✅

import java.util.Arrays;
import java.util.List;

@Controller
public class ProfilController {

    @Autowired
    private KullaniciService kullaniciService;

    @GetMapping("/profil")
    public String profilSayfasi(Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Kullanici kullanici = kullaniciService.findByKullaniciAdi(username);
        
        model.addAttribute("kullanici", kullanici);
        return "profil"; 
    }
    
    @GetMapping("/profil/duzenle")
    public String profilDuzenleFormu(Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Kullanici kullanici = kullaniciService.findByKullaniciAdi(username);
        
        model.addAttribute("kullanici", kullanici);
        
        List<String> universiteListesi = Arrays.asList(
            "Adıyaman Üniversitesi", "İstanbul Teknik Üniversitesi", "Orta Doğu Teknik Üniversitesi",
            "Boğaziçi Üniversitesi", "Hacettepe Üniversitesi", "Gazi Üniversitesi",
            "Ankara Üniversitesi", "Ege Üniversitesi", "Dokuz Eylül Üniversitesi",
            "Marmara Üniversitesi", "Yıldız Teknik Üniversitesi", "İstanbul Üniversitesi",
            "Koç Üniversitesi", "Sabancı Üniversitesi", "Bilkent Üniversitesi",
            "Çukurova Üniversitesi", "Akdeniz Üniversitesi", "Erciyes Üniversitesi",
            "Fırat Üniversitesi", "Karadeniz Teknik Üniversitesi", "Selçuk Üniversitesi",
            "Uludağ Üniversitesi", "Anadolu Üniversitesi"
        );
        model.addAttribute("universiteler", universiteListesi);
        
        return "profil_duzenle"; 
    }
    
    @PostMapping("/profil/guncelle")
    public String profiliGuncelle(@ModelAttribute Kullanici kullaniciFormu,
                                  @RequestParam(required = false) String eskiSifre,
                                  @RequestParam(required = false) String yeniSifre) {
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        
        kullaniciService.updateKullanici(username, kullaniciFormu);
        
        if (eskiSifre != null && !eskiSifre.isEmpty() && yeniSifre != null && !yeniSifre.isEmpty()) {
            boolean basarili = kullaniciService.sifreDegistir(username, eskiSifre, yeniSifre);
            
            if (!basarili) {
                return "redirect:/profil/duzenle?error=sifre";
            }
        }
        
        return "redirect:/profil?success"; 
    }
}