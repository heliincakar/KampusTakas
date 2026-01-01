package com.kampus.takasuygulamasi.model;

import jakarta.persistence.*;
import java.time.LocalDateTime; // BU IMPORT ÖNEMLİ ✅

@Entity
public class Ilan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String urunAdi;
    private String aciklama;
    
    @Column(length = 10000000)
    private String fotografUrl;
    
    // --- YENİ EKLENENLER ---
    private boolean onayli = false; //admin onayı için
    
    private LocalDateTime tarih = LocalDateTime.now(); //sıralama için

    @ManyToOne
    @JoinColumn(name = "kullanici_id")
    private Kullanici kullanici;

    @ManyToOne
    @JoinColumn(name = "kategori_id")
    private Kategori kategori;

    public Ilan() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUrunAdi() { return urunAdi; }
    public void setUrunAdi(String urunAdi) { this.urunAdi = urunAdi; }

    public String getAciklama() { return aciklama; }
    public void setAciklama(String aciklama) { this.aciklama = aciklama; }

    public String getFotografUrl() { return fotografUrl; }
    public void setFotografUrl(String fotografUrl) { this.fotografUrl = fotografUrl; }

    public boolean isOnayli() { return onayli; }
    public void setOnayli(boolean onayli) { this.onayli = onayli; }

    public LocalDateTime getTarih() { return tarih; }
    public void setTarih(LocalDateTime tarih) { this.tarih = tarih; }

    public Kullanici getKullanici() { return kullanici; }
    public void setKullanici(Kullanici kullanici) { this.kullanici = kullanici; }

    public Kategori getKategori() { return kategori; }
    public void setKategori(Kategori kategori) { this.kategori = kategori; }
}