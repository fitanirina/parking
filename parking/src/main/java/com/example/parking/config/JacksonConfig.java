package com.example.parking.config;

import com.fasterxml.jackson.databind.JsonInclude;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateDeserializer;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateTimeDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateTimeSerializer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.jackson.Jackson2ObjectMapperBuilderCustomizer;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Formats de dates JSON attendus par le front Angular :
 *   LocalDateTime -> "2026-12-08T14:00"
 *   LocalDate     -> "2026-12-08"
 */
@Configuration
public class JacksonConfig {

    private static final DateTimeFormatter DATE_HEURE = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jsonDates() {
        return builder -> builder
                .serializationInclusion(JsonInclude.Include.NON_NULL)
                .serializers(new LocalDateTimeSerializer(DATE_HEURE), new LocalDateSerializer(DATE))
                .deserializers(new LocalDateTimeDeserializer(DATE_HEURE), new LocalDateDeserializer(DATE));
    }
}
