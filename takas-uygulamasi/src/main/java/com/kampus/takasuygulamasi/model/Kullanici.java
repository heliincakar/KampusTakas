package com.kampus.takasuygulamasi.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.util.List;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Kullanici {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String kullaniciAdi; //email

    @Column(nullable = false)
    private String sifre;

    @Column(nullable = false)
    private String rol;

    private String universite;
    
    private String adSoyad;

    @OneToMany(mappedBy = "kullanici", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Ilan> ilanlar;

    @OneToMany(mappedBy = "gonderen", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Mesaj> gonderilenMesajlar;

    @OneToMany(mappedBy = "alici", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Mesaj> alinanMesajlar;

    //constructorlar
    public Kullanici() {
        this.rol = "ROLE_USER";
    }

    public Kullanici(String kullaniciAdi, String sifre) {
        this.kullaniciAdi = kullaniciAdi;
        this.sifre = sifre;
        this.rol = "ROLE_USER";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getKullaniciAdi() { return kullaniciAdi; }
    public void setKullaniciAdi(String kullaniciAdi) { this.kullaniciAdi = kullaniciAdi; }

    public String getSifre() { return sifre; }
    public void setSifre(String sifre) { this.sifre = sifre; }

    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }
    
    public String getUniversite() { return universite; }
    public void setUniversite(String universite) { this.universite = universite; }

    public String getAdSoyad() { return adSoyad; }
    public void setAdSoyad(String adSoyad) { this.adSoyad = adSoyad; } 
    
    public List<Ilan> getIlanlar() { return ilanlar; }
    public void setIlanlar(List<Ilan> ilanlar) { this.ilanlar = ilanlar; }
    
    public List<Mesaj> getGonderilenMesajlar() { return gonderilenMesajlar; }
    public void setGonderilenMesajlar(List<Mesaj> gonderilenMesajlar) { this.gonderilenMesajlar = gonderilenMesajlar; }

    public List<Mesaj> getAlinanMesajlar() { return alinanMesajlar; }
    public void setAlinanMesajlar(List<Mesaj> alinanMesajlar) { this.alinanMesajlar = alinanMesajlar; }
}