package com.blockpick.rent.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "rone_region")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RoneRegion {

    public static final int SEOUL_CODE = 500002;

    @Id
    private int code;

    @Column(nullable = false, length = 20)
    private String name;

    @Column(length = 20)
    private String groupName;
}
