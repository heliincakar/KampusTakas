package com.kampus.takasuygulamasi.dto;

import lombok.Data;

@Data
public class MesajIstegi {
    private Long ilanId;
    private Long gonderenId;
    private Long aliciId;
    private String icerik;
}