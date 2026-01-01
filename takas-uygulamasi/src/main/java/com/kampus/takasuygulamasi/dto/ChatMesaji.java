package com.kampus.takasuygulamasi.dto;

public class ChatMesaji {
    
    private Long ilanId;
    private Long aliciId;
    private String icerik;

    public Long getIlanId() { return ilanId; }
    public void setIlanId(Long ilanId) { this.ilanId = ilanId; }

    public Long getAliciId() { return aliciId; }
    public void setAliciId(Long aliciId) { this.aliciId = aliciId; }

    public String getIcerik() { return icerik; }
    public void setIcerik(String icerik) { this.icerik = icerik; }
}