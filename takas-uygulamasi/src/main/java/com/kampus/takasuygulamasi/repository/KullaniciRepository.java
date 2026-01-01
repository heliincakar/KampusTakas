package com.kampus.takasuygulamasi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.kampus.takasuygulamasi.model.Kullanici;

@Repository
public interface KullaniciRepository extends JpaRepository<Kullanici, Long> {
    Kullanici findByKullaniciAdi(String kullaniciAdi);

}