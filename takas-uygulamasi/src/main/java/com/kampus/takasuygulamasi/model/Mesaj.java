package com.kampus.takasuygulamasi.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Mesaj {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String icerik;
    private LocalDateTime tarih;

    @ManyToOne
    @JoinColumn(name = "gonderen_id")

    private Kullanici gonderen;

    @ManyToOne
    @JoinColumn(name = "alici_id")
    private Kullanici alici;

    @ManyToOne
    @JoinColumn(name = "ilan_id")
    private Ilan ilan;
    
    
    public Mesaj() {
        this.tarih = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getIcerik() { return icerik; }
    public void setIcerik(String icerik) { this.icerik = icerik; }
    public LocalDateTime getTarih() { return tarih; }
    public void setTarih(LocalDateTime tarih) { this.tarih = tarih; }
    public Kullanici getGonderen() { return gonderen; }
    public void setGonderen(Kullanici gonderen) { this.gonderen = gonderen; }
    public Kullanici getAlici() { return alici; }
    public void setAlici(Kullanici alici) { this.alici = alici; }
    public Ilan getIlan() { return ilan; }
    public void setIlan(Ilan ilan) { this.ilan = ilan; }
}