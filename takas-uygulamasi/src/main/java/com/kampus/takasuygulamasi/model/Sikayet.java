package com.kampus.takasuygulamasi.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Sikayet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String konu;
    private Long ilgiliId; //şikayet edilen mesajın veya ilanın idsi
    private String aciklama;

    @ManyToOne
    @JoinColumn(name = "sikayet_eden_id")
    private Kullanici sikayetEden;
    
    private LocalDateTime tarih = LocalDateTime.now();

    // Getter & Setter
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getKonu() { return konu; }
    public void setKonu(String konu) { this.konu = konu; }
    public Long getIlgiliId() { return ilgiliId; }
    public void setIlgiliId(Long ilgiliId) { this.ilgiliId = ilgiliId; }
    public String getAciklama() { return aciklama; }
    public void setAciklama(String aciklama) { this.aciklama = aciklama; }
    public Kullanici getSikayetEden() { return sikayetEden; }
    public void setSikayetEden(Kullanici sikayetEden) { this.sikayetEden = sikayetEden; }
    public LocalDateTime getTarih() { return tarih; }
    public void setTarih(LocalDateTime tarih) { this.tarih = tarih; }
}