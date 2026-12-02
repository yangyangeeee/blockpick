package com.blockpick.alley.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.service.AlleyService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/alleys")
@RequiredArgsConstructor
public class AlleyController {

    private final AlleyService alleyService;

    @GetMapping("/{code}")
    public AlleyDetailResponse getAlley(@PathVariable String code) {
        return alleyService.getAlley(code);
    }
}
