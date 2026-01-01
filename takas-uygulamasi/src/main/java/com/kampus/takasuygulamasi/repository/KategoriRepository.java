   package com.kampus.takasuygulamasi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.kampus.takasuygulamasi.model.Kategori;

@Repository
public interface KategoriRepository extends JpaRepository<Kategori, Long> {
    Kategori findByAd(String ad);
}