package com.kampus.takasuygulamasi.repository;

import com.kampus.takasuygulamasi.model.Mesaj;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MesajRepository extends JpaRepository<Mesaj, Long> {

    @Query("SELECT m FROM Mesaj m WHERE m.alici.id = :userId OR m.gonderen.id = :userId ORDER BY m.tarih DESC")
    List<Mesaj> findKullaniciMesajlari(@Param("userId") Long userId);

    @Query("SELECT m FROM Mesaj m WHERE m.ilan.id = :ilanId AND " +
           "((m.gonderen.id = :user1 AND m.alici.id = :user2) OR " +
           "(m.gonderen.id = :user2 AND m.alici.id = :user1)) " +
           "ORDER BY m.tarih ASC")
    List<Mesaj> findSohbetDetayi(@Param("user1") Long user1Id, 
                                 @Param("user2") Long user2Id, 
                                 @Param("ilanId") Long ilanId);
    void deleteByIlan_Id(Long ilanId);
    
}