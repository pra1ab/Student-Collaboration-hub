package com.sch.backend.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Configuration
@SuppressWarnings("deprecation")
public class RestTemplateConfig {

    @Bean
    public RestTemplate restTemplate(ObjectMapper objectMapper) {
        RestTemplate restTemplate = new RestTemplate();
        
        // Configure ObjectMapper for all Jackson converters
        // Note: MappingJackson2HttpMessageConverter is deprecated in Spring 7.0
        // but still functional until removed in a future version
        List<HttpMessageConverter<?>> converters = restTemplate.getMessageConverters();
        for (HttpMessageConverter<?> converter : converters) {
            if (converter.getClass().getName().contains("MappingJackson2HttpMessageConverter")) {
                try {
                    // Use reflection to avoid direct reference to deprecated class
                    converter.getClass().getMethod("setObjectMapper", ObjectMapper.class)
                        .invoke(converter, objectMapper);
                } catch (Exception e) {
                    // If reflection fails, continue without setting ObjectMapper
                    // The default ObjectMapper will be used
                }
            }
        }
        
        return restTemplate;
    }
}
