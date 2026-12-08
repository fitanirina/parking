package com.example.parking.dto.response;

import org.springframework.data.domain.Page;

import java.util.List;

/** Page de reponse au format attendu par le front : { items, total, page, size }. */
public record PageResponse<T>(
        List<T> items,
        long total,
        int page,
        int size) {

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getTotalElements(), page.getNumber(), page.getSize());
    }

    public static <T> PageResponse<T> of(List<T> items, int page, int size) {
        return new PageResponse<>(items, items.size(), page, size);
    }
}
