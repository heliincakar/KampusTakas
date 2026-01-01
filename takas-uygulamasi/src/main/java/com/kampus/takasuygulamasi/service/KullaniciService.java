package com.kampus.takasuygulamasi.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.kampus.takasuygulamasi.model.Kullanici;
import com.kampus.takasuygulamasi.repository.KullaniciRepository;

import java.util.Collections;
import java.util.List;

@Service
public class KullaniciService implements UserDetailsService {

    private final KullaniciRepository kullaniciRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public KullaniciService(KullaniciRepository kullaniciRepository, PasswordEncoder passwordEncoder) {
        this.kullaniciRepository = kullaniciRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // --- ZATEN VAR OLAN METODU GÜÇLENDİRDİK (Artık her şeyi güncelliyor) ---
    public void updateKullanici(String username, Kullanici yeniBilgiler) {
        Kullanici mevcut = kullaniciRepository.findByKullaniciAdi(username);
        
        if (mevcut != null) {
            // Ad Soyad varsa güncelle
            if (yeniBilgiler.getAdSoyad() != null) {
                mevcut.setAdSoyad(yeniBilgiler.getAdSoyad());
            }
            // Üniversite varsa güncelle
            if (yeniBilgiler.getUniversite() != null) {
                mevcut.setUniversite(yeniBilgiler.getUniversite());
            }
            // Şifre varsa güncelle (Zaten şifrelenmiş gelmesi lazım)
            if (yeniBilgiler.getSifre() != null && !yeniBilgiler.getSifre().isEmpty()) {
                mevcut.setSifre(yeniBilgiler.getSifre());
            }
            
            kullaniciRepository.save(mevcut);
        }
    }
    // -----------------------------------------------------------------------

    public Kullanici findByKullaniciAdi(String username) {
        return kullaniciRepository.findByKullaniciAdi(username);
    }
    
    public Kullanici getKullaniciById(Long id) {
        return kullaniciRepository.findById(id).orElse(null);
    }

    public Kullanici registerUser(Kullanici kullanici) {
        if (kullanici.getKullaniciAdi() != null && !kullanici.getKullaniciAdi().endsWith(".edu.tr")) {
            throw new IllegalArgumentException("Hata: Sadece .edu.tr uzantılı mail adresleri kayıt olabilir!");
        }
        
        if (kullanici.getUniversite() == null || kullanici.getUniversite().isEmpty()) {
             throw new IllegalArgumentException("Hata: Üniversite seçimi zorunludur!");
        }

        String sifrelenmisSifre = passwordEncoder.encode(kullanici.getSifre());
        kullanici.setSifre(sifrelenmisSifre);

        if (kullanici.getRol() == null || kullanici.getRol().isEmpty()) {
            kullanici.setRol("ROLE_USER");
        }

        return kullaniciRepository.save(kullanici);
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Kullanici kullanici = kullaniciRepository.findByKullaniciAdi(username);
        if (kullanici == null) {
            throw new UsernameNotFoundException(username + " bulunamadı.");
        }
        List<GrantedAuthority> roller = Collections.singletonList(new SimpleGrantedAuthority(kullanici.getRol()));
        return new User(kullanici.getKullaniciAdi(), kullanici.getSifre(), roller);
    }
    
    public boolean sifreDegistir(String username, String eskiSifre, String yeniSifre) {
        Kullanici kullanici = findByKullaniciAdi(username);
        if (kullanici != null && passwordEncoder.matches(eskiSifre, kullanici.getSifre())) {
            kullanici.setSifre(passwordEncoder.encode(yeniSifre));
            kullaniciRepository.save(kullanici);
            return true;
        }
        return false;
    }
}