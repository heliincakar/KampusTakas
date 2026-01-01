package com.kampus.takasuygulamasi.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.model.Kategori;
import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.model.Mesaj; // EKLENDİ
import com.kampus.takasuygulamasi.repository.IlanRepository;
import com.kampus.takasuygulamasi.repository.KategoriRepository;
import com.kampus.takasuygulamasi.repository.KullaniciRepository;
import com.kampus.takasuygulamasi.repository.MesajRepository; // EKLENDİ

import java.util.List;

@Configuration
public class VeriYukleyici {

    @Bean
    public CommandLineRunner baslangicVerileri(KategoriRepository kategoriRepository, 
                                               KullaniciRepository kullaniciRepository,
                                               IlanRepository ilanRepository,
                                               MesajRepository mesajRepository, // EKLENDİ
                                               PasswordEncoder passwordEncoder) {
        return args -> {

            // ... (Kategori ve Admin kodları aynı kalsın) ...
            if (kategoriRepository.count() == 0) {
                kategoriRepository.save(new Kategori("Elektronik"));
                kategoriRepository.save(new Kategori("Kitap & Ders Notu"));
                kategoriRepository.save(new Kategori("Ev Eşyası"));
                kategoriRepository.save(new Kategori("Giyim"));
                kategoriRepository.save(new Kategori("Diğer"));
            }

            if (kullaniciRepository.findByKullaniciAdi("admin") == null) {
                Kullanici admin = new Kullanici();
                admin.setKullaniciAdi("admin");
                admin.setSifre(passwordEncoder.encode("admin123")); 
                admin.setRol("ROLE_ADMIN");
                admin.setAdSoyad("Admin");
                admin.setUniversite("Yönetim");
                kullaniciRepository.save(admin);
            }

            // 🚨 İLAN TEMİZLİĞİ 🚨
            List<Ilan> tumIlanlar = ilanRepository.findAll();
            for (Ilan ilan : tumIlanlar) {
                if (ilan.getKullanici() == null) {
                    System.out.println("❌ BOZUK İLAN SİLİNDİ: " + ilan.getUrunAdi());
                    ilanRepository.delete(ilan);
                }
            }

            // 🚨 MESAJ TEMİZLİĞİ (YENİ EKLENEN KISIM) 🚨
            // Göndereni, alıcısı veya ilanı silinmiş mesajları temizle
            List<Mesaj> tumMesajlar = mesajRepository.findAll();
            for (Mesaj m : tumMesajlar) {
                if (m.getGonderen() == null || m.getAlici() == null || m.getIlan() == null) {
                    System.out.println("❌ BOZUK MESAJ SİLİNDİ (ID: " + m.getId() + ")");
                    mesajRepository.delete(m);
                }
            }
        };
    }
}