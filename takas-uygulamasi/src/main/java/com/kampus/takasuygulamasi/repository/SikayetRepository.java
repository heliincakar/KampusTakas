package com.kampus.takasuygulamasi.repository;

import com.kampus.takasuygulamasi.model.Sikayet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SikayetRepository extends JpaRepository<Sikayet, Long> {
    List<Sikayet> findAllByOrderByTarihDesc();
}