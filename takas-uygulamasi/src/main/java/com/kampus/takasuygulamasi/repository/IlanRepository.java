package com.kampus.takasuygulamasi.repository;

import com.kampus.takasuygulamasi.model.Ilan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface IlanRepository extends JpaRepository<Ilan, Long> {
    
    List<Ilan> findByKategori_Ad(String kategoriAdi);
    List<Ilan> findByKullanici_KullaniciAdi(String kullaniciAdi);
    List<Ilan> findByUrunAdiContainingIgnoreCase(String keyword);

    List<Ilan> findByOnayliTrueOrderByTarihDesc(); 
    List<Ilan> findByOnayliFalseOrderByTarihDesc();
}