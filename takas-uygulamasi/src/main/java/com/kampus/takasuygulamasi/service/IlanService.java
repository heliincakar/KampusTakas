package com.kampus.takasuygulamasi.service;

import com.kampus.takasuygulamasi.model.Ilan;
import com.kampus.takasuygulamasi.repository.IlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class IlanService {

    @Autowired
    private IlanRepository ilanRepository;
    
    @Autowired
    private com.kampus.takasuygulamasi.repository.MesajRepository mesajRepository;

    // 1. İLAN KAYDET (Tarih ve Onay Ayarı)
    public void createIlan(Ilan ilan) {
        if(ilan.getTarih() == null) {
            ilan.setTarih(LocalDateTime.now());
        }
        //admin onayı beklesin diye varsayılan false kalıyor (Ilan.java)
        ilanRepository.save(ilan);
    }

    public List<Ilan> getAllIlanlar(String kategoriAdi, String aramaKelimesi) {
        if (kategoriAdi != null && !kategoriAdi.isEmpty()) {
            return ilanRepository.findByKategori_Ad(kategoriAdi);
        }
        if (aramaKelimesi != null && !aramaKelimesi.isEmpty()) {
            return ilanRepository.findByUrunAdiContainingIgnoreCase(aramaKelimesi);
        }
        return ilanRepository.findByOnayliTrueOrderByTarihDesc();
    }

    public Ilan getIlanById(Long id) {
        return ilanRepository.findById(id).orElse(null);
    }

    public List<Ilan> getKullaniciIlanlari(String username) {
        return ilanRepository.findByKullanici_KullaniciAdi(username);
    }

    @org.springframework.transaction.annotation.Transactional 
    public void deleteIlanById(Long id) {

        mesajRepository.deleteByIlan_Id(id);
        
        ilanRepository.deleteById(id);}
}