package com.kampus.takasuygulamasi.config;

import org.springframework.boot.web.error.ErrorAttributeOptions;
import org.springframework.boot.web.servlet.error.DefaultErrorAttributes;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.WebRequest;

import java.util.Map;

@Component //spring'in bu sınıfı tanımasını ve varsayılan hata yöneticisi yerine bunu kullanmasını sağlar
public class CustomErrorAttributes extends DefaultErrorAttributes {

    @Override
    public Map<String, Object> getErrorAttributes(WebRequest webRequest, ErrorAttributeOptions options) {
        Map<String, Object> attributes = super.getErrorAttributes(webRequest, options);

        attributes.put("Yönetici Mesajı", "Aldığınız hatayı admin@kampustakas.com adresine bildirebilirsiniz.");
        attributes.put("Proje", "Kampüs Takas Uygulaması v1.0");

        return attributes;
    }
}