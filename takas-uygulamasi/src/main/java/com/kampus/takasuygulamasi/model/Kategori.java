package com.kampus.takasuygulamasi.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
public class Kategori {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String ad; 

    @OneToMany(mappedBy = "kategori", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Ilan> ilanlar;

    public Kategori() {}

    public Kategori(String ad) {
        this.ad = ad;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAd() { return ad; }
    public void setAd(String ad) { this.ad = ad; }

    public List<Ilan> getIlanlar() { return ilanlar; }
    public void setIlanlar(List<Ilan> ilanlar) { this.ilanlar = ilanlar; }
}