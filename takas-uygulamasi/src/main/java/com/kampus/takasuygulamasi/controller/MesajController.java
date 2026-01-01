package com.kampus.takasuygulamasi.controller;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.model.Mesaj;
import com.kampus.takasuygulamasi.repository.MesajRepository;
import com.kampus.takasuygulamasi.service.IlanService;
import com.kampus.takasuygulamasi.service.KullaniciService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
public class MesajController {

    @Autowired
    private MesajRepository mesajRepository;
    @Autowired
    private KullaniciService kullaniciService;
    @Autowired
    private IlanService ilanService;

    @GetMapping("/mesajlar")
    public String mesajKutusu(Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Kullanici ben = kullaniciService.findByKullaniciAdi(username);

        List<Mesaj> tumMesajlar = mesajRepository.findKullaniciMesajlari(ben.getId());
        
        // --- GRUPLAMA MANTIĞI (WHATSAPP GİBİ) ---
        Map<String, Mesaj> sohbetGruplari = new HashMap<>();
        
        for (Mesaj m : tumMesajlar) {
            // Sohbetin diğer tarafı kim?
            Kullanici karsiTaraf = m.getGonderen().getId().equals(ben.getId()) ? m.getAlici() : m.getGonderen();
            
            // Benzersiz Anahtar: İlanID + KarşıTarafID
            // Böylece aynı kişiyle farklı ilanlar için konuşursan ayrı ayrı görünür.
            String key = m.getIlan().getId() + "-" + karsiTaraf.getId();
            
            // Eğer bu sohbet daha önce listeye eklenmediyse veya bu mesaj daha yeniyse güncelle
            if (!sohbetGruplari.containsKey(key) || m.getTarih().isAfter(sohbetGruplari.get(key).getTarih())) {
                sohbetGruplari.put(key, m);
            }
        }
        
        // Map'ten Listeye çevirip tarihe göre (yeniden eskiye) sırala
        List<Mesaj> sonMesajlar = new ArrayList<>(sohbetGruplari.values());
        sonMesajlar.sort((m1, m2) -> m2.getTarih().compareTo(m1.getTarih()));
        // ----------------------------------------

        model.addAttribute("mesajlar", sonMesajlar);
        model.addAttribute("ben", ben);
        
        return "mesaj_kutusu";
    }
    
    @GetMapping("/mesajlar/yaz/{ilanId}")
    public String sohbetBaslat(@PathVariable Long ilanId, Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        
        Ilan ilan = ilanService.getIlanById(ilanId);
        
        if(ilan.getKullanici().getKullaniciAdi().equals(username)) { //kullanıcı kendi ilanına mesaj atamasın
            return "redirect:/ilanlar/detay/" + ilanId + "?error=kendi_ilanin";
        }

        return "redirect:/sohbet?ilanId=" + ilanId + "&aliciId=" + ilan.getKullanici().getId();
    }

    @GetMapping("/sohbet")
    public String sohbetEkrani(@RequestParam Long ilanId, @RequestParam Long aliciId, Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici ben = kullaniciService.findByKullaniciAdi(auth.getName());
        
        Kullanici karsiTaraf = kullaniciService.getKullaniciById(aliciId);
        Ilan ilan = ilanService.getIlanById(ilanId);

        List<Mesaj> sohbetGecmisi = mesajRepository.findSohbetDetayi(ben.getId(), karsiTaraf.getId(), ilanId);

        model.addAttribute("ilan", ilan);
        model.addAttribute("ben", ben);
        model.addAttribute("karsiTaraf", karsiTaraf);
        model.addAttribute("sohbetGecmisi", sohbetGecmisi);

        return "sohbet"; 
    }

    @PostMapping("/mesajlar/gonder")
    public String mesajGonder(@RequestParam Long ilanId, @RequestParam Long aliciId, @RequestParam String icerik) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Kullanici gonderen = kullaniciService.findByKullaniciAdi(auth.getName());
        Kullanici alici = kullaniciService.getKullaniciById(aliciId);
        Ilan ilan = ilanService.getIlanById(ilanId);

        Mesaj mesaj = new Mesaj();
        mesaj.setGonderen(gonderen);
        mesaj.setAlici(alici);
        mesaj.setIlan(ilan);
        mesaj.setIcerik(icerik);
        mesaj.setTarih(LocalDateTime.now());

        mesajRepository.save(mesaj);

        return "redirect:/sohbet?ilanId=" + ilanId + "&aliciId=" + aliciId;
    }
}